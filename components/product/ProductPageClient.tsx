"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { PortableText } from "@portabletext/react";
import { useCartStore } from "@/lib/store/cartStore";
import { urlFor } from "@/sanity/lib/image";
import { formatPrice } from "@/lib/formatPrice";
import { getEffectivePrice, isOnSale } from "@/lib/salePrice";
import { useAnalyticsEvent } from "@/components/analytics/Analytics";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { resolveSizeTable, SIZE_COLUMNS } from "@/lib/sizeGuide";
import type { Product, ProductSize, SizeGuide } from "@/types";

const WHATSAPP_CHECKOUT = (process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "whatsapp") !== "full";

interface ProductPageClientProps {
  product: Product;
  exchangeRate: number;
  whatsAppNumber?: string;
  /** Site Settings → Size Guide from Studio; built-in tables are used when empty. */
  sizeGuide?: SizeGuide | null;
}

export default function ProductPageClient({ product, exchangeRate, whatsAppNumber = "", sizeGuide = null }: ProductPageClientProps) {
  const prefersReduced = useReducedMotion();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const sizeGuideRef = useRef<HTMLDivElement>(null);
  // Both overlays: focus moves in, Tab stays inside, Esc closes, focus returns to the opener
  useFocusTrap(lightboxRef, lightboxOpen, { onEscape: () => setLightboxOpen(false) });
  useFocusTrap(sizeGuideRef, sizeGuideOpen, { onEscape: () => setSizeGuideOpen(false) });
  const [openAccordion, setOpenAccordion] = useState<string | null>("Details");
  const [adding, setAdding] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const track = useAnalyticsEvent();

  const currentColor = product.colors?.find((c) => c.name === selectedColor);
  const displayImages = currentColor?.images?.length
    ? currentColor.images
    : product.images ?? [];

  const getVariant = useCallback(
    (colorName: string, size: ProductSize) =>
      product.availability?.find((v) => v.colorName === colorName && v.size === size),
    [product.availability]
  );

  const colorInStock = (colorName: string) =>
    product.availability?.some((v) => v.colorName === colorName && v.inStock);

  const sizeInStock = (size: ProductSize) => {
    if (!selectedColor) return true;
    const v = getVariant(selectedColor, size);
    return v?.inStock ?? false;
  };

  const canAddToCart =
    selectedColor &&
    selectedSize &&
    sizeInStock(selectedSize);

  const onSale = isOnSale(product);
  const effectivePrice = getEffectivePrice(product);
  const { primary: priceLBP, secondary: priceUSD } = formatPrice(effectivePrice, exchangeRate);
  const { primary: origPriceLBP } = onSale
    ? formatPrice(product.priceUSD, exchangeRate)
    : { primary: null };

  const handleAddToCart = async () => {
    if (!canAddToCart || !selectedSize) return;
    setAdding(true);
    addItem({
      productId: product._id,
      slug: product.slug.current,
      name: product.name,
      brand: product.brand?.name ?? "",
      color: selectedColor,
      size: selectedSize,
      qty: 1,
      priceUSD: effectivePrice,
      image: displayImages[0],
      inStock: true,
    });
    track("AddToCart", { value: effectivePrice, currency: "USD", content_name: product.name });
    setTimeout(() => setAdding(false), 600);
  };

  const allSizes: ProductSize[] = ["S", "M", "L", "XL", "2XL"];

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-24 pb-20">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--ink-muted)] mb-8">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:underline">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:underline">{product.category}</Link>
        <span>/</span>
        <span className="text-[var(--ink)]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Gallery — LEFT */}
        <div>
          {/* Main image */}
          <div
            className="aspect-[4/5] relative bg-[var(--surface)] overflow-hidden cursor-zoom-in mb-4"
            onClick={() => setLightboxOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="View full size image"
            onKeyDown={(e) => e.key === "Enter" && setLightboxOpen(true)}
          >
            <AnimatePresence mode="wait">
              {displayImages[activeImg] && (
                <motion.div
                  key={activeImg}
                  className="absolute inset-0"
                  initial={prefersReduced ? {} : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Image
                    src={urlFor(displayImages[activeImg]).width(900).height(1080).url()}
                    alt={`${product.name} — view ${activeImg + 1}`}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Thumbnails */}
          {displayImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {displayImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-current={activeImg === i ? "true" : undefined}
                  className={`w-16 h-20 shrink-0 relative overflow-hidden border transition-colors focus-visible:outline-2 ${
                    activeImg === i ? "border-[var(--ink)]" : "border-[var(--line)]"
                  }`}
                >
                  <Image
                    src={urlFor(img).width(128).height(160).url()}
                    alt=""
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Buy box — RIGHT (sticky) */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          {/* Brand */}
          <Link
            href={`/shop?brand=${product.brand?.slug?.current}`}
            className="label text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2"
          >
            {product.brand?.name?.toUpperCase()}
          </Link>

          {/* Name */}
          <h1 className="font-display text-3xl md:text-4xl mt-2 leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="mt-4">
            {onSale && (
              <span className="label-sm bg-[var(--ink)] text-[var(--bg)] px-2 py-1 inline-block mb-2">SALE</span>
            )}
            <div className="flex items-baseline flex-wrap gap-x-3 gap-y-0.5">
              {onSale && (
                <span className="text-sm text-[var(--ink-muted)] line-through">{origPriceLBP}</span>
              )}
              <span className="text-lg font-medium">{priceLBP}</span>
              <span className="text-sm text-[var(--ink-muted)]">{priceUSD}</span>
            </div>
          </div>

          {/* Color swatches */}
          {product.colors?.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <p className="label-sm text-[var(--ink-muted)]">COLOR</p>
                <p className="text-xs text-[var(--ink-muted)]">{selectedColor}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => {
                  const inStock = colorInStock(color.name);
                  return (
                    <button
                      key={color.name}
                      onClick={() => {
                        setSelectedColor(color.name);
                        setSelectedSize(null);
                        setActiveImg(0);
                      }}
                      aria-label={`${color.name}${!inStock ? " — sold out" : ""}`}
                      aria-pressed={selectedColor === color.name}
                      disabled={!inStock}
                      className={`w-8 h-8 border-2 rounded-full transition-all focus-visible:outline-2 ${
                        selectedColor === color.name
                          ? "border-[var(--ink)]"
                          : "border-transparent"
                      } ${!inStock ? "opacity-40 cursor-not-allowed" : "hover:border-[var(--ink-muted)]"}`}
                      style={{ backgroundColor: color.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Size buttons */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <p className="label-sm text-[var(--ink-muted)]">SIZE</p>
              <button
                onClick={() => setSizeGuideOpen(true)}
                className="label-sm text-[var(--ink-muted)] hover:text-[var(--ink)] underline transition-colors focus-visible:outline-2"
              >
                SIZE GUIDE
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {allSizes.map((sz) => {
                const inStock = sizeInStock(sz);
                const hasVariant = product.sizes?.includes(sz) || product.availability?.some((v) => v.size === sz);
                if (!hasVariant) return null;

                return (
                  <button
                    key={sz}
                    onClick={() => inStock && setSelectedSize(sz)}
                    aria-label={`Size ${sz}${!inStock ? " — sold out" : ""}`}
                    aria-pressed={selectedSize === sz}
                    disabled={!inStock}
                    className={`w-12 h-12 border text-sm transition-all focus-visible:outline-2 ${
                      selectedSize === sz
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                        : inStock
                        ? "border-[var(--line)] hover:border-[var(--ink)]"
                        : "border-[var(--line)] opacity-40 cursor-not-allowed line-through"
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            disabled={!canAddToCart || adding}
            className={`btn btn-primary w-full mt-6 justify-center text-sm ${
              !canAddToCart ? "opacity-40 cursor-not-allowed" : ""
            }`}
          >
            {!selectedSize
              ? "Select a size"
              : !sizeInStock(selectedSize)
              ? "Sold out"
              : adding
              ? "Added!"
              : "Add to cart"}
          </button>

          {/* Accordions */}
          <div className="mt-8 border-t border-[var(--line)]">
            {[
              {
                title: "Details",
                content: product.description ? (
                  <div className="prose prose-sm max-w-none text-[var(--ink-muted)]">
                    <PortableText value={product.description as never} />
                  </div>
                ) : (
                  <p className="text-sm text-[var(--ink-muted)]">Authentic luxury piece. Contact us for more details.</p>
                ),
              },
              {
                title: "Delivery & Returns",
                content: (
                  <div className="text-sm text-[var(--ink-muted)] space-y-2">
                    <p>
                      {WHATSAPP_CHECKOUT
                        ? "Delivery across Lebanon. The delivery fee for your area is confirmed on WhatsApp when you order."
                        : "Delivery across Lebanon. Fees calculated at checkout based on your area."}
                    </p>
                    <p>Payment accepted via Whish Money and Cash on Delivery.</p>
                    <p>For returns and exchanges, please contact us via WhatsApp.</p>
                  </div>
                ),
              },
              {
                title: `About ${product.brand?.name ?? "the Brand"}`,
                content: (
                  <p className="text-sm text-[var(--ink-muted)]">
                    {product.brand?.name} is one of the luxury houses we curate at AA+.{" "}
                    <Link href={`/shop?brand=${product.brand?.slug?.current}`} className="underline hover:text-[var(--ink)] transition-colors">
                      View all {product.brand?.name} pieces →
                    </Link>
                  </p>
                ),
              },
            ].map(({ title, content }) => (
              <div key={title} className="border-b border-[var(--line)]">
                <button
                  onClick={() => setOpenAccordion(openAccordion === title ? null : title)}
                  aria-expanded={openAccordion === title}
                  className="flex items-center justify-between w-full py-4 label-sm text-left focus-visible:outline-2"
                >
                  <span>{title.toUpperCase()}</span>
                  <span className="text-base leading-none" aria-hidden>
                    {openAccordion === title ? "−" : "+"}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === title && (
                    <motion.div
                      initial={prefersReduced ? {} : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-4">{content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            ref={lightboxRef}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Product image fullscreen"
          >
            <button
              className="absolute top-4 right-4 text-white p-2 hover:opacity-60 transition-opacity focus-visible:outline-white"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen"
            >
              <LightboxCloseIcon />
            </button>
            {displayImages[activeImg] && (
              <div className="relative w-full max-w-3xl max-h-[90vh] aspect-[4/5] mx-4">
                <Image
                  src={urlFor(displayImages[activeImg]).width(1200).height(1500).url()}
                  alt={product.name}
                  fill
                  className="object-contain"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Size guide modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            ref={sizeGuideRef}
            className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Size guide"
          >
            <motion.div
              className="bg-[var(--surface)] w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 md:p-8"
              initial={prefersReduced ? {} : { y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl">Size Guide</h2>
                <button onClick={() => setSizeGuideOpen(false)} aria-label="Close" className="p-1 hover:opacity-60 focus-visible:outline-2">
                  <CloseIcon />
                </button>
              </div>
              <SizeGuideTable guide={sizeGuide} category={product.category} />
              <p className="text-xs text-[var(--ink-muted)] mt-6">
                Fit varies by brand — message us if unsure.
                {whatsAppNumber.replace(/\D/g, "") && (
                  <>
                    {" "}
                    <a
                      href={`https://wa.me/${whatsAppNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[var(--ink)] transition-colors focus-visible:outline-2"
                    >
                      WhatsApp us
                    </a>
                  </>
                )}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SizeGuideTable({ guide, category }: { guide: SizeGuide | null; category: string }) {
  const rows = resolveSizeTable(guide, category);

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr className="border-b border-[var(--line)]">
          <th scope="col" className="text-left py-2 label-sm text-[var(--ink-muted)] font-normal">MEASUREMENT</th>
          {SIZE_COLUMNS.map((sz) => (
            <th key={sz} scope="col" className="py-2 label-sm text-[var(--ink-muted)] font-normal text-center">{sz}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-[var(--line)]">
            <th scope="row" className="py-3 text-left font-normal text-[var(--ink-muted)]">{row.label}</th>
            {SIZE_COLUMNS.map((sz) => (
              <td key={sz} className="py-3 text-center">{row.values[sz]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LightboxCloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" aria-hidden>
      <line x1="3" y1="3" x2="21" y2="21" strokeLinecap="round" />
      <line x1="21" y1="3" x2="3" y2="21" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <line x1="2" y1="2" x2="16" y2="16" strokeLinecap="round" />
      <line x1="16" y1="2" x2="2" y2="16" strokeLinecap="round" />
    </svg>
  );
}
