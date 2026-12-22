import { defineField, defineType } from "sanity";

const sizeTableFields = [
  { name: "label", title: "Measurement", type: "string" as const },
  { name: "S", title: "S", type: "string" as const },
  { name: "M", title: "M", type: "string" as const },
  { name: "L", title: "L", type: "string" as const },
  { name: "XL", title: "XL", type: "string" as const },
  { name: "XXL", title: "2XL", type: "string" as const },
];

export default defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    // Store info [CLIENT]
    defineField({ name: "heroStatement", title: "Hero Statement", type: "string", initialValue: "Curated luxury menswear. Nothing excess — only the pieces that matter." }),
    defineField({ name: "storeWhatsAppNumber", title: "WhatsApp Number [CLIENT]", type: "string", description: "Include country code, e.g. 9613012345" }),
    defineField({ name: "instagramUrl", title: "Instagram URL [CLIENT]", type: "url" }),
    defineField({ name: "email", title: "Contact Email [CLIENT]", type: "string" }),
    defineField({ name: "phone", title: "Phone [CLIENT]", type: "string" }),
    defineField({ name: "storeAddress", title: "Store Address [CLIENT]", type: "text", rows: 2 }),
    defineField({
      name: "mapCoordinates",
      title: "Map Coordinates [CLIENT]",
      type: "object",
      fields: [
        { name: "lat", title: "Latitude", type: "number" },
        { name: "lng", title: "Longitude", type: "number" },
      ],
    }),
    defineField({ name: "openingHours", title: "Opening Hours [CLIENT]", type: "text", rows: 3 }),

    // Pricing
    defineField({
      name: "exchangeRate",
      title: "LBP / USD Exchange Rate",
      type: "number",
      initialValue: 89500,
      validation: (R) => R.required().positive(),
      description: "e.g. 89500 means $1 = 89,500 L.L.",
    }),
    defineField({ name: "codFeeUSD", title: "Cash on Delivery Fee (USD, default 0)", type: "number", initialValue: 0 }),

    // About
    defineField({
      name: "aboutContent",
      title: "About Content [CLIENT]",
      type: "array",
      of: [{ type: "block" }, { type: "image", options: { hotspot: true } }],
      description: "Placeholder: confident curated-luxury menswear story. Replace with client copy.",
    }),

    // Size guide
    defineField({
      name: "sizeGuide",
      title: "Size Guide",
      description: "Shown in the size-guide popup on product pages. Outerwear uses the Tops table when its own is empty; built-in tables are used when a table is empty.",
      type: "object",
      fields: [
        {
          name: "tops",
          title: "Tops (chest, shoulder, length in cm)",
          type: "array",
          of: [{ type: "object", fields: sizeTableFields }],
        },
        {
          name: "bottoms",
          title: "Bottoms (waist, hip, inseam in cm)",
          type: "array",
          of: [{ type: "object", fields: sizeTableFields }],
        },
        {
          name: "outerwear",
          title: "Outerwear (chest, shoulder, length in cm)",
          type: "array",
          of: [{ type: "object", fields: sizeTableFields }],
        },
      ],
    }),

    // Returns / shipping [CLIENT]
    defineField({
      name: "returnsPolicy",
      title: "Returns & Exchange Policy [CLIENT]",
      type: "array",
      of: [{ type: "block" }],
      description: "PLACEHOLDER — review with client. Exchange within [X] days; items unworn with tags; initiate via WhatsApp.",
    }),
    defineField({
      name: "shippingInfo",
      title: "Shipping Information [CLIENT]",
      type: "array",
      of: [{ type: "block" }],
    }),

    // Legal [CLIENT]
    defineField({
      name: "privacyPolicy",
      title: "Privacy Policy [CLIENT — review with a lawyer]",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "termsConditions",
      title: "Terms & Conditions [CLIENT — review with a lawyer]",
      type: "array",
      of: [{ type: "block" }],
    }),
  ],
  preview: { prepare: () => ({ title: "Site Settings" }) },
});
