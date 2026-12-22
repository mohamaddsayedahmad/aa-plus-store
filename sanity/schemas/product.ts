import { defineField, defineType } from "sanity";

const SIZES = ["S", "M", "L", "XL", "2XL"] as const;

export default defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Product Name", type: "string", validation: (R) => R.required() }),
    defineField({ name: "slug", title: "Slug", type: "slug", options: { source: "name" }, validation: (R) => R.required() }),
    defineField({
      name: "brand",
      title: "Brand",
      type: "reference",
      to: [{ type: "brand" }],
      validation: (R) => R.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: { list: ["Tops", "Bottoms", "Outerwear"], layout: "radio" },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "priceUSD",
      title: "Price (USD)",
      type: "number",
      validation: (R) => R.required().positive(),
    }),
    defineField({
      name: "salePriceUSD",
      title: "Sale Price (USD)",
      description: "Optional. Leave blank for no sale. Must be less than the regular price.",
      type: "number",
      validation: (R) =>
        R.custom((value, context) => {
          if (value === undefined || value === null) return true;
          if (value <= 0) return "Sale price must be a positive number.";
          const doc = context.document as { priceUSD?: number };
          if (typeof doc?.priceUSD === "number" && value >= doc.priceUSD)
            return "Sale price must be less than the regular price.";
          return true;
        }),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      of: [{ type: "image", options: { hotspot: true }, fields: [{ name: "alt", title: "Alt Text", type: "string" }] }],
      validation: (R) => R.required().min(1),
    }),
    defineField({
      name: "colors",
      title: "Colors",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "name", title: "Color Name", type: "string", validation: (R) => R.required() },
            { name: "swatchHex", title: "Swatch Hex (e.g. #FFFFFF)", type: "string", validation: (R) => R.required() },
            {
              name: "images",
              title: "Color-Specific Images (optional)",
              type: "array",
              of: [{ type: "image", options: { hotspot: true }, fields: [{ name: "alt", title: "Alt Text", type: "string" }] }],
            },
          ],
          preview: {
            select: { title: "name", subtitle: "swatchHex" },
          },
        },
      ],
      validation: (R) => R.required().min(1),
    }),
    defineField({
      name: "sizes",
      title: "Available Sizes",
      type: "array",
      of: [{ type: "string" }],
      options: { list: SIZES.map((s) => ({ title: s, value: s })) },
    }),
    defineField({
      name: "availability",
      title: "Stock Availability",
      description: "Toggle each color + size combination as in-stock or sold-out.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "colorName", title: "Color", type: "string" },
            {
              name: "size",
              title: "Size",
              type: "string",
              options: { list: SIZES.map((s) => ({ title: s, value: s })), layout: "radio" },
            },
            { name: "inStock", title: "In Stock", type: "boolean", initialValue: true },
          ],
          preview: {
            select: { title: "colorName", subtitle: "size", inStock: "inStock" },
            prepare(sel: Record<string, string>) {
              return { title: `${sel.title} / ${sel.subtitle}`, subtitle: sel.inStock ? "✓ In stock" : "✗ Sold out" };
            },
          },
        },
      ],
    }),
    defineField({ name: "featured", title: "Featured (shows in New In / hero)", type: "boolean", initialValue: false }),
    defineField({ name: "createdAt", title: "Created At", type: "datetime", initialValue: () => new Date().toISOString() }),
  ],
  preview: {
    select: { title: "name", subtitle: "brand.name", media: "images.0" },
    prepare(selection: Record<string, string>) {
      return selection;
    },
  },
});
