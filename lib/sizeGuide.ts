import type { SizeGuide, SizeGuideRow } from "@/types";

export const SIZE_COLUMNS = ["S", "M", "L", "XL", "2XL"] as const;
export type SizeColumn = (typeof SIZE_COLUMNS)[number];

export interface SizeTableRow {
  label: string;
  values: Record<SizeColumn, string>;
}

// Used until the owner fills in Site Settings → Size Guide in Studio.
const DEFAULT_TOPS: SizeGuideRow[] = [
  { label: "Chest (cm)", S: "88–92", M: "94–98", L: "100–104", XL: "106–110", XXL: "112–116" },
  { label: "Shoulder (cm)", S: "42", M: "43.5", L: "45", XL: "46.5", XXL: "48" },
  { label: "Length (cm)", S: "68", M: "70", L: "72", XL: "74", XXL: "76" },
];
const DEFAULT_BOTTOMS: SizeGuideRow[] = [
  { label: "Waist (cm)", S: "74–78", M: "80–84", L: "86–90", XL: "92–96", XXL: "98–102" },
  { label: "Hip (cm)", S: "90–94", M: "96–100", L: "102–106", XL: "108–112", XXL: "114–118" },
  { label: "Inseam (cm)", S: "76", M: "78", L: "80", XL: "80", XXL: "80" },
];

const hasRows = (rows?: SizeGuideRow[] | null): rows is SizeGuideRow[] =>
  Array.isArray(rows) && rows.some((r) => r?.label?.trim());

/**
 * Size table for a product category. Prefers the Studio size guide (Sanity stores
 * the 2XL column under the key "XXL" because field names cannot start with a digit);
 * Outerwear falls back to the Tops table; built-in tables are the last resort.
 */
export function resolveSizeTable(guide: SizeGuide | null | undefined, category: string): SizeTableRow[] {
  const fromStudio =
    category === "Bottoms"
      ? guide?.bottoms
      : category === "Outerwear"
      ? hasRows(guide?.outerwear) ? guide?.outerwear : guide?.tops
      : guide?.tops;
  const rows = hasRows(fromStudio) ? fromStudio : category === "Bottoms" ? DEFAULT_BOTTOMS : DEFAULT_TOPS;

  return rows
    .filter((r) => r?.label?.trim())
    .map((r) => ({
      label: r.label,
      values: { S: r.S ?? "–", M: r.M ?? "–", L: r.L ?? "–", XL: r.XL ?? "–", "2XL": r.XXL ?? "–" },
    }));
}
