/**
 * Single source of truth for all price display formatting.
 * USD entered by owner → LBP displayed as primary, USD as secondary.
 */

export function formatLBP(lbp: number): string {
  return (
    lbp.toLocaleString("en-US", { maximumFractionDigits: 0 }) + " L.L."
  );
}

export function formatUSD(usd: number): string {
  return "$" + usd.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export interface FormattedPrice {
  primary: string;   // e.g. "115,455,000 L.L."
  secondary: string; // e.g. "≈ $1,290"
  lbp: number;
  usd: number;
}

export function formatPrice(priceUSD: number, exchangeRate: number): FormattedPrice {
  const lbp = Math.round(priceUSD * exchangeRate);
  return {
    primary: formatLBP(lbp),
    secondary: "≈ " + formatUSD(priceUSD),
    lbp,
    usd: priceUSD,
  };
}
