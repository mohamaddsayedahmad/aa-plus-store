/** True when a Portable Text field has at least one block (Studio can leave an empty array behind). */
export function hasContent(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0;
}
