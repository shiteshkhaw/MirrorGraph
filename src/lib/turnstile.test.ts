import { describe, expect, it, vi } from "vitest";
import { verifyTurnstileToken } from "@/lib/turnstile";

describe("verifyTurnstileToken", () => {
  it("fails closed when token or secret key is missing", async () => {
    const fetchSpy = vi.fn();

    expect(
      await verifyTurnstileToken("   ", "1.2.3.4", {
        secretKey: "test-secret",
        fetchImpl: fetchSpy,
      })
    ).toEqual({ success: false, errorCodes: ["missing-input-response"] });

    expect(
      await verifyTurnstileToken("valid-token", "1.2.3.4", {
        secretKey: "",
        fetchImpl: fetchSpy,
      })
    ).toEqual({ success: false, errorCodes: ["missing-input-secret"] });

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts form-encoded payload to Cloudflare siteverify and handles responses", async () => {
    const fetchOk = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    const okResult = await verifyTurnstileToken("tok_123", "203.0.113.1", {
      secretKey: "sec_456",
      fetchImpl: fetchOk as unknown as typeof fetch,
    });
    expect(okResult).toEqual({ success: true, errorCodes: [] });
    expect(fetchOk).toHaveBeenCalledOnce();
    const [url, init] = fetchOk.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify"
    );
    expect(init.method).toBe("POST");
    expect(String(init.body)).toContain("secret=sec_456");
    expect(String(init.body)).toContain("response=tok_123");
    expect(String(init.body)).toContain("remoteip=203.0.113.1");

    const fetchFail = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: false,
        "error-codes": ["invalid-input-response"],
      }),
    });
    const failResult = await verifyTurnstileToken("bad", null, {
      secretKey: "sec_456",
      fetchImpl: fetchFail as unknown as typeof fetch,
    });
    expect(failResult).toEqual({
      success: false,
      errorCodes: ["invalid-input-response"],
    });
  });

  it("fails closed on HTTP or network errors", async () => {
    const fetchHttpError = vi.fn().mockResolvedValue({ ok: false });
    expect(
      await verifyTurnstileToken("tok", null, {
        secretKey: "sec",
        fetchImpl: fetchHttpError as unknown as typeof fetch,
      })
    ).toEqual({ success: false, errorCodes: ["verification-http-error"] });

    const fetchThrow = vi.fn().mockRejectedValue(new Error("offline"));
    expect(
      await verifyTurnstileToken("tok", null, {
        secretKey: "sec",
        fetchImpl: fetchThrow as unknown as typeof fetch,
      })
    ).toEqual({ success: false, errorCodes: ["verification-network-error"] });
  });
});
