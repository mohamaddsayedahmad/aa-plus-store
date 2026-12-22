import { groq } from "next-sanity";

// ── Fragments ──────────────────────────────────────────────

const imageFragment = groq`{
  asset->{ _id, url, metadata { lqip, dimensions } },
  hotspot, crop, alt
}`;

const brandFragment = groq`{
  _id, name, slug, order,
  logo ${imageFragment},
  featuredImage ${imageFragment}
}`;

const productCardFragment = groq`{
  _id, name, slug, priceUSD, salePriceUSD, featured, createdAt,
  brand-> { name, slug },
  category,
  images[0..1] ${imageFragment},
  colors[] { name, swatchHex },
  availability[] { colorName, size, inStock }
}`;

const productFullFragment = groq`{
  _id, name, slug, priceUSD, salePriceUSD, description, featured, createdAt,
  brand-> ${brandFragment},
  category,
  images[] ${imageFragment},
  colors[] {
    name, swatchHex,
    images[] ${imageFragment}
  },
  sizes,
  availability[] { colorName, size, inStock }
}`;

// ── Queries ────────────────────────────────────────────────

export const allBrandsQuery = groq`
  *[_type == "brand"] | order(order asc) ${brandFragment}
`;

export const allProductsQuery = groq`
  *[_type == "product"] | order(createdAt desc) ${productCardFragment}
`;

export const featuredProductsQuery = groq`
  *[_type == "product" && featured == true] | order(createdAt desc)[0...8] ${productCardFragment}
`;

export const productBySlugQuery = groq`
  *[_type == "product" && slug.current == $slug][0] ${productFullFragment}
`;

export const allProductSlugsQuery = groq`
  *[_type == "product"]{ "slug": slug.current }
`;

export const allBrandSlugsQuery = groq`
  *[_type == "brand"]{ "slug": slug.current }
`;

export const relatedProductsQuery = groq`
  *[_type == "product" && slug.current != $slug && (brand._ref == $brandId || category == $category)] | order(createdAt desc)[0...4] ${productCardFragment}
`;

export const deliveryZonesQuery = groq`
  *[_type == "deliveryZone"] | order(areaName asc) {
    _id, areaName, feeUSD
  }
`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0] {
    exchangeRate, storeWhatsAppNumber, instagramUrl, email, phone,
    storeAddress, mapCoordinates, openingHours, heroStatement,
    aboutContent, sizeGuide, codFeeUSD,
    returnsPolicy, shippingInfo, privacyPolicy, termsConditions
  }
`;
