/**
 * Seed script — creates 3 placeholder brands, 3 delivery zones, site settings, and 9 products.
 * Run: npx tsx scripts/seed.ts
 * Requires NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN in env.
 */

import { createClient } from "@sanity/client";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-01-01",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});

async function seed() {
  console.log("Seeding AA+ content…");

  // Brands
  const [brand1, brand2, brand3] = await Promise.all([
    client.createIfNotExists({
      _id: "brand-maison",
      _type: "brand",
      name: "Maison Éclat",
      slug: { _type: "slug", current: "maison-eclat" },
      order: 1,
    }),
    client.createIfNotExists({
      _id: "brand-noir",
      _type: "brand",
      name: "Noir Collective",
      slug: { _type: "slug", current: "noir-collective" },
      order: 2,
    }),
    client.createIfNotExists({
      _id: "brand-ombre",
      _type: "brand",
      name: "Ombre House",
      slug: { _type: "slug", current: "ombre-house" },
      order: 3,
    }),
  ]);

  console.log("✓ Brands seeded");

  // Delivery zones
  await Promise.all([
    client.createIfNotExists({ _id: "zone-beirut", _type: "deliveryZone", areaName: "Beirut", feeUSD: 3 }),
    client.createIfNotExists({ _id: "zone-mount-lebanon", _type: "deliveryZone", areaName: "Mount Lebanon", feeUSD: 5 }),
    client.createIfNotExists({ _id: "zone-north", _type: "deliveryZone", areaName: "North Lebanon", feeUSD: 8 }),
    client.createIfNotExists({ _id: "zone-south", _type: "deliveryZone", areaName: "South Lebanon", feeUSD: 8 }),
    client.createIfNotExists({ _id: "zone-bekaa", _type: "deliveryZone", areaName: "Bekaa", feeUSD: 8 }),
  ]);

  console.log("✓ Delivery zones seeded");

  // Site settings
  await client.createIfNotExists({
    _id: "siteSettings",
    _type: "siteSettings",
    exchangeRate: 89500,
    heroStatement: "Curated luxury menswear. Nothing excess — only the pieces that matter.",
    storeWhatsAppNumber: "9611234567",
    codFeeUSD: 0,
    sizeGuide: {
      tops: [
        { label: "Chest (cm)", S: "88–92", M: "94–98", L: "100–104", XL: "106–110", XXL: "112–116" },
        { label: "Shoulder (cm)", S: "42", M: "43.5", L: "45", XL: "46.5", XXL: "48" },
        { label: "Length (cm)", S: "68", M: "70", L: "72", XL: "74", XXL: "76" },
      ],
      bottoms: [
        { label: "Waist (cm)", S: "74–78", M: "80–84", L: "86–90", XL: "92–96", XXL: "98–102" },
        { label: "Hip (cm)", S: "90–94", M: "96–100", L: "102–106", XL: "108–112", XXL: "114–118" },
        { label: "Inseam (cm)", S: "76", M: "78", L: "80", XL: "80", XXL: "80" },
      ],
    },
  });

  console.log("✓ Site settings seeded");

  // Products — 3 per brand
  const productData = [
    // Maison Éclat
    { id: "prod-1", brand: brand1, name: "Oversized Wool Coat", slug: "oversized-wool-coat", category: "Outerwear", price: 1290, featured: true },
    { id: "prod-2", brand: brand1, name: "Tailored Wool Trousers", slug: "tailored-wool-trousers", category: "Bottoms", price: 590, featured: false },
    { id: "prod-3", brand: brand1, name: "Silk Crewneck", slug: "silk-crewneck", category: "Tops", price: 420, featured: true },
    // Noir Collective
    { id: "prod-4", brand: brand2, name: "Technical Shell Jacket", slug: "technical-shell-jacket", category: "Outerwear", price: 890, featured: true },
    { id: "prod-5", brand: brand2, name: "Slim Cargo Pants", slug: "slim-cargo-pants", category: "Bottoms", price: 480, featured: false },
    { id: "prod-6", brand: brand2, name: "Long Sleeve Jersey", slug: "long-sleeve-jersey", category: "Tops", price: 220, featured: false },
    // Ombre House
    { id: "prod-7", brand: brand3, name: "Linen Blazer", slug: "linen-blazer", category: "Outerwear", price: 750, featured: false },
    { id: "prod-8", brand: brand3, name: "Wide Leg Trousers", slug: "wide-leg-trousers", category: "Bottoms", price: 390, featured: true },
    { id: "prod-9", brand: brand3, name: "Cotton Poplin Shirt", slug: "cotton-poplin-shirt", category: "Tops", price: 280, featured: false },
  ] as const;

  const colors = [
    { name: "Black", swatchHex: "#0F0F0F" },
    { name: "Stone", swatchHex: "#C8BEB0" },
    { name: "Navy", swatchHex: "#1C2B4A" },
  ];

  const sizes = ["S", "M", "L", "XL", "2XL"];

  await Promise.all(
    productData.map((p, idx) => {
      const productColors = colors.slice(0, 2 + (p.id === "prod-1" ? 1 : 0));
      const availability = productColors.flatMap((c) =>
        sizes.map((sz) => ({
          _key: `${c.name}-${sz}`,
          colorName: c.name,
          size: sz,
          inStock: Math.random() > 0.2,
        }))
      );

      return client.createIfNotExists({
        _id: p.id,
        _type: "product",
        name: p.name,
        slug: { _type: "slug", current: p.slug },
        brand: { _type: "reference", _ref: p.brand._id },
        category: p.category,
        priceUSD: p.price,
        colors: productColors.map((c, i) => ({ _key: `color-${i}`, ...c })),
        sizes,
        availability,
        featured: p.featured,
        createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
      });
    })
  );

  console.log("✓ Products seeded");
  console.log("\nSeed complete! Open Sanity Studio at /studio to add real product images.");
}

seed().catch(console.error);
