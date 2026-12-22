import type { Product } from "@/types";
import { urlFor } from "@/sanity/lib/image";
import { getEffectivePrice } from "@/lib/salePrice";

interface ProductJsonLdProps {
  product: Product;
  exchangeRate: number;
  siteUrl: string;
}

export default function ProductJsonLd({ product, exchangeRate, siteUrl }: ProductJsonLdProps) {
  const lbpPrice = Math.round(getEffectivePrice(product) * exchangeRate);
  const imgUrl = product.images?.[0]
    ? urlFor(product.images[0]).width(1200).height(1200).url()
    : null;

  const inStock = product.availability?.some((v) => v.inStock);

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand?.name ?? "AA+" },
    description: "Authentic luxury menswear from AA+ Lebanon.",
    image: imgUrl ? [imgUrl] : undefined,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.slug.current}`,
      priceCurrency: "LBP",
      price: lbpPrice,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "AA+" },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
