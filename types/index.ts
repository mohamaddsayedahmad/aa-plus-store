// ──────────────────────────────────────────
// Sanity document types
// ──────────────────────────────────────────

export interface SanityImage {
  _type: "image";
  asset: { _ref: string; _type: "reference" };
  hotspot?: { x: number; y: number; height: number; width: number };
  alt?: string;
}

export interface Brand {
  _id: string;
  _type: "brand";
  name: string;
  slug: { current: string };
  logo?: SanityImage;
  featuredImage?: SanityImage;
  order: number;
}

export type ProductCategory = "Tops" | "Bottoms" | "Outerwear";
export type ProductSize = "S" | "M" | "L" | "XL" | "2XL";

export interface ProductColor {
  name: string;
  swatchHex: string;
  images?: SanityImage[];
}

export interface ProductVariant {
  colorName: string;
  size: ProductSize;
  inStock: boolean;
}

export interface Product {
  _id: string;
  _type: "product";
  name: string;
  slug: { current: string };
  brand: Brand;
  category: ProductCategory;
  priceUSD: number;
  salePriceUSD?: number;
  description?: unknown; // Portable Text
  images: SanityImage[];
  colors: ProductColor[];
  sizes: ProductSize[];
  availability: ProductVariant[];
  featured?: boolean;
  createdAt: string;
}

export interface DeliveryZone {
  _id: string;
  _type: "deliveryZone";
  areaName: string;
  feeUSD: number;
}

export interface SiteSettings {
  _id: string;
  _type: "siteSettings";
  exchangeRate: number;
  storeWhatsAppNumber?: string;
  instagramUrl?: string;
  email?: string;
  phone?: string;
  storeAddress?: string;
  mapCoordinates?: { lat: number; lng: number };
  openingHours?: string;
  aboutContent?: unknown;
  heroStatement?: string;
  sizeGuide?: SizeGuide;
  codFeeUSD?: number;
  returnsPolicy?: unknown;
  shippingInfo?: unknown;
  privacyPolicy?: unknown;
  termsConditions?: unknown;
}

/** One measurement row of the Studio size guide. The 2XL column is stored as "XXL". */
export interface SizeGuideRow {
  label: string;
  S?: string;
  M?: string;
  L?: string;
  XL?: string;
  XXL?: string;
}

export interface SizeGuide {
  tops?: SizeGuideRow[];
  bottoms?: SizeGuideRow[];
  outerwear?: SizeGuideRow[];
}

// ──────────────────────────────────────────
// Cart types
// ──────────────────────────────────────────

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  color: string;
  size: ProductSize;
  qty: number;
  priceUSD: number;
  image?: SanityImage;
  inStock?: boolean;
}

// ──────────────────────────────────────────
// Order types
// ──────────────────────────────────────────

export type PaymentMethod = "whish" | "cod";
export type PaymentStatus = "paid" | "pending";

export interface OrderItem {
  brand: string;
  name: string;
  color: string;
  size: ProductSize;
  qty: number;
  priceUSD: number;
  priceLBP: number;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  email?: string;
}

export interface OrderDelivery {
  area: string;
  city: string;
  address: string;
  notes?: string;
}

export interface Order {
  orderId: string;
  createdAt: string;
  customer: OrderCustomer;
  delivery: OrderDelivery;
  items: OrderItem[];
  subtotalUSD: number;
  subtotalLBP: number;
  deliveryFeeUSD: number;
  deliveryFeeLBP: number;
  codFeeUSD: number;
  codFeeLBP: number;
  totalUSD: number;
  totalLBP: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  idempotencyKey?: string;
}

// ──────────────────────────────────────────
// Checkout form
// ──────────────────────────────────────────

export interface CheckoutFormData {
  name: string;
  phone: string;
  email: string;
  area: string;
  city: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  honeypot: string;
}
