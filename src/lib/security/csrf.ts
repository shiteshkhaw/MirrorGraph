import "server-only";

/**
 * CSRF protection via Origin / Referer validation for state-changing
 * requests (POST/PUT/PATCH/DELETE). Uses the same-origin check recommended
 * by OWASP.
 */

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface OriginCheckResult {
  ok: boolean;
  reason?: string;
}

export function checkOrigin(
  request: Request,
  allowedOrigins?: string[]
): OriginCheckResult {
  const method = request.method.toUpperCase();
  if (SAFE_METHODS.has(method)) {
    return { ok: true };
  }

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const requestUrl = new URL(request.url);
  const host = requestUrl.host;

  const allowed = allowedOrigins ?? [];

  // If Origin is present, it must match an allowed origin or the request host.
  if (origin) {
    if (allowed.includes(origin)) return { ok: true };
    try {
      const originUrl = new URL(origin);
      if (originUrl.host === host) return { ok: true };
    } catch {
      return { ok: false, reason: "invalid origin" };
    }
    return { ok: false, reason: "origin mismatch" };
  }

  // Fall back to Referer if Origin is missing (some browsers omit Origin).
  if (referer) {
    try {
      const refUrl = new URL(referer);
      if (allowed.includes(refUrl.origin)) return { ok: true };
      if (refUrl.host === host) return { ok: true };
    } catch {
      return { ok: false, reason: "invalid referer" };
    }
    return { ok: false, reason: "referer mismatch" };
  }

  // No Origin and no Referer on a state-changing request.
  return { ok: false, reason: "missing origin/referer" };
}