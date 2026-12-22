let counter = 1;

/** Generate AA#### order ID from timestamp for uniqueness without a DB sequence. */
export function generateOrderId(): string {
  const ts = Date.now().toString().slice(-4);
  const suffix = String(counter++).padStart(4, "0");
  return `AA${ts}${suffix}`;
}
