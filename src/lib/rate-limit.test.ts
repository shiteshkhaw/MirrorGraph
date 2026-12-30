import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetRateLimitBucketsForTests,
  checkRateLimit,
  getClientIpFromRequest,
} from "@/lib/rate-limit";

describe("rate-limit", () => {
  beforeEach(() => {
    __resetRateLimitBucketsForTests();
  });

  it("allows requests within the window and blocks when exceeded", () => {
    const opts = { maxRequests: 2, windowMs: 60_000, now: 1_000 };
    expect(checkRateLimit("otp:1.1.1.1", opts).allowed).toBe(true);
    expect(checkRateLimit("otp:1.1.1.1", opts).allowed).toBe(true);

    const blocked = checkRateLimit("otp:1.1.1.1", opts);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Separate IP is independent.
    expect(checkRateLimit("otp:2.2.2.2", opts).allowed).toBe(true);

    // After window expires, requests are allowed again.
    expect(
      checkRateLimit("otp:1.1.1.1", {
        maxRequests: 2,
        windowMs: 60_000,
        now: 62_000,
      }).allowed
    ).toBe(true);
  });

  it("extracts client IP from x-forwarded-for or x-real-ip", () => {
    const forwardedReq = new Request("https://example.com", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    expect(getClientIpFromRequest(forwardedReq)).toBe("203.0.113.10");

    const realIpReq = new Request("https://example.com", {
      headers: { "x-real-ip": "198.51.100.7" },
    });
    expect(getClientIpFromRequest(realIpReq)).toBe("198.51.100.7");

    expect(getClientIpFromRequest(new Request("https://example.com"))).toBe(
      "unknown"
    );
  });
});
