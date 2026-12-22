/**
 * Server-side rate limiting for the order endpoint.
 * Uses Upstash Redis when configured; falls back to in-memory Map.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;

// In-memory fallback (not shared across serverless instances, but good enough for light traffic)
const store = new Map<string, RateLimitEntry>();

function cleanStore() {
  const now = Date.now();
  store.forEach((entry, key) => {
    if (entry.resetAt < now) store.delete(key);
  });
}

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterMs?: number }> {
  // Try Upstash if configured
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const key = `rl:order:${ip}`;
      const url = `${process.env.UPSTASH_REDIS_REST_URL}/pipeline`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, Math.ceil(WINDOW_MS / 1000)],
        ]),
      });
      const [[, count]] = await res.json();
      if (count > MAX_REQUESTS) {
        return { allowed: false, retryAfterMs: WINDOW_MS };
      }
      return { allowed: true };
    } catch {
      // Fall through to in-memory
    }
  }

  // In-memory fallback
  cleanStore();
  const now = Date.now();
  const entry = store.get(ip) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  store.set(ip, entry);

  if (entry.count > MAX_REQUESTS) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }
  return { allowed: true };
}
