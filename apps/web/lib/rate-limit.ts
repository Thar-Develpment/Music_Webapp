interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const stores = new Map<string, Map<string, RateLimitRecord>>();

/**
 * Extracts the client IP from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for") || "";
  const realIp = request.headers.get("x-real-ip") || "";
  return forwardedFor.split(",")[0]?.trim() || realIp.trim() || "127.0.0.1";
}

/**
 * Sliding-window in-memory IP rate limiter scoped by namespace.
 * Returns true if the request should be blocked (rate limit exceeded).
 */
export function isRateLimited(
  namespace: string,
  ip: string,
  maxRequests: number,
  windowMs: number
): boolean {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map<string, RateLimitRecord>();
    stores.set(namespace, store);
  }

  const now = Date.now();

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 1000) {
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) {
        store.delete(key);
      }
    }
  }

  const record = store.get(ip);
  if (!record || now > record.resetAt) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (record.count >= maxRequests) {
    return true;
  }

  record.count += 1;
  return false;
}
