const SAFE_ORIGIN = "https://mirrorgraph.local";
const CONTROL_CHARS_REGEX = /[\u0000-\u001f\u007f]/;

/**
 * Decodes a redirect target once and allows only safe relative app paths
 * starting with a single "/". Falls back to `fallback` for anything else.
 */
export function getSafeRedirectPath(
  target: string | null | undefined,
  fallback = "/"
): string {
  if (typeof target !== "string" || target.length === 0) {
    return fallback;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(target);
  } catch {
    return fallback;
  }

  if (
    decoded.length === 0 ||
    decoded !== decoded.trim() ||
    CONTROL_CHARS_REGEX.test(decoded) ||
    !decoded.startsWith("/") ||
    decoded.startsWith("//") ||
    decoded.startsWith("/\\") ||
    decoded.includes("\\")
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(decoded, SAFE_ORIGIN);
    if (parsed.origin !== SAFE_ORIGIN) {
      return fallback;
    }
  } catch {
    return fallback;
  }

  return decoded;
}
