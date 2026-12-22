interface HasPrice {
  priceUSD: number;
  salePriceUSD?: number;
}

export function getEffectivePrice(product: HasPrice): number {
  return product.salePriceUSD ?? product.priceUSD;
}

export function isOnSale(product: HasPrice): boolean {
  return typeof product.salePriceUSD === "number" && product.salePriceUSD < product.priceUSD;
}

export function salePercent(product: HasPrice): number | null {
  if (!isOnSale(product)) return null;
  return Math.round((1 - product.salePriceUSD! / product.priceUSD) * 100);
}
