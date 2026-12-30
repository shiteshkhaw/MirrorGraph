export interface RateLimitOptions {
  maxRequests: number;
  windowMs: number;
  now?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 2_000;

function pruneExpired(key: string, cutoff: number): number[] {
  const existing = buckets.get(key);
  if (!existing) {
    return [];
  }
  const active = existing.filter((timestamp) => timestamp > cutoff);
  if (active.length === 0) {
    buckets.delete(key);
  } else {
    buckets.set(key, active);
  }
  return active;
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = options.now ?? Date.now();
  const cutoff = now - options.windowMs;

  if (buckets.size >= MAX_TRACKED_KEYS && !buckets.has(key)) {
    for (const trackedKey of buckets.keys()) {
      pruneExpired(trackedKey, cutoff);
      if (buckets.size < MAX_TRACKED_KEYS) {
        break;
      }
    }
    if (buckets.size >= MAX_TRACKED_KEYS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) {
        buckets.delete(oldestKey);
      }
    }
  }

  const active = pruneExpired(key, cutoff);

  if (active.length >= options.maxRequests) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + options.windowMs - now) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  active.push(now);
  buckets.set(key, active);

  return {
    allowed: true,
    remaining: Math.max(0, options.maxRequests - active.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

export function __resetRateLimitBucketsForTests() {
  buckets.clear();
}
