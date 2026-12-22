import { getEffectivePrice } from "@/lib/salePrice";
import type { Product } from "@/types";

export type SortKey = "newest" | "price_asc" | "price_desc" | "brand_az";
const SORT_KEYS: SortKey[] = ["newest", "price_asc", "price_desc", "brand_az"];

export interface ShopFilters {
  query: string;
  brands: string[];
  categories: string[];
  sizes: string[];
  sort: SortKey;
  sortExplicit: boolean;
  inStockOnly: boolean;
}

const list = (v: string | null) => v?.split(",").filter(Boolean) ?? [];

/** Read the shop's URL state (the single source of truth for filters). */
export function parseShopParams(queryString: string): ShopFilters {
  const p = new URLSearchParams(queryString);
  const sort = p.get("sort") as SortKey | null;
  const validSort = sort !== null && SORT_KEYS.includes(sort);
  return {
    query: (p.get("q") ?? "").trim(),
    brands: list(p.get("brand")),
    categories: list(p.get("category")),
    sizes: list(p.get("size")),
    sort: validSort ? (sort as SortKey) : "newest",
    sortExplicit: validSort,
    inStockOnly: p.get("inStock") === "1",
  };
}

/** Text search used by both the search overlay and /shop?q= — name, brand or category. */
export function matchesQuery(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    product.name.toLowerCase().includes(q) ||
    (product.brand?.name?.toLowerCase().includes(q) ?? false) ||
    (product.category?.toLowerCase().includes(q) ?? false)
  );
}

export function filterProducts(products: Product[], f: ShopFilters): Product[] {
  let result = products.filter((p) => matchesQuery(p, f.query));
  if (f.brands.length) result = result.filter((p) => f.brands.includes(p.brand?.slug?.current));
  if (f.categories.length) result = result.filter((p) => f.categories.includes(p.category));
  if (f.sizes.length) {
    result = result.filter((p) => p.availability?.some((v) => f.sizes.includes(v.size) && v.inStock));
  }
  if (f.inStockOnly) result = result.filter((p) => p.availability?.some((v) => v.inStock));

  switch (f.sort) {
    case "price_asc":  return [...result].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    case "price_desc": return [...result].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    case "brand_az":   return [...result].sort((a, b) => (a.brand?.name ?? "").localeCompare(b.brand?.name ?? ""));
    default:           return [...result].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}
