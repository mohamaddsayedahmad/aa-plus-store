/**
 * Reduce a user-supplied redirect target to a path on this site.
 * Absolute and protocol-relative URLs ("https://…", "//…", "/\…") fall back to "/".
 */
export function safeRedirectPath(target: string | null): string {
  if (!target?.startsWith("/")) return "/";
  const base = "http://internal.invalid";
  try {
    const url = new URL(target, base);
    // Dot segments can normalise to a leading "//", which browsers treat as another host.
    if (url.origin !== base || url.pathname.startsWith("//")) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}
