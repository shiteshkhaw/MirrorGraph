import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { checkOrigin } from "@/lib/security/csrf";

describe("csrf origin check", () => {
  it("allows GET requests without origin", () => {
    const req = new Request("https://app.example.com/settings", { method: "GET" });
    const r = checkOrigin(req);
    expect(r.ok).toBe(true);
  });

  it("allows POST with matching origin header", () => {
    const req = new Request("https://app.example.com/settings", {
      method: "POST",
      headers: { origin: "https://app.example.com" },
    });
    const r = checkOrigin(req);
    expect(r.ok).toBe(true);
  });

  it("denies POST with mismatched origin", () => {
    const req = new Request("https://app.example.com/settings", {
      method: "POST",
      headers: { origin: "https://evil.example.com" },
    });
    const r = checkOrigin(req);
    expect(r.ok).toBe(false);
  });

  it("falls back to referer when origin missing", () => {
    const req = new Request("https://app.example.com/settings", {
      method: "POST",
      headers: { referer: "https://app.example.com/page" },
    });
    const r = checkOrigin(req);
    expect(r.ok).toBe(true);
  });

  it("denies state-changing with no origin/referer", () => {
    const req = new Request("https://app.example.com/settings", { method: "DELETE" });
    const r = checkOrigin(req);
    expect(r.ok).toBe(false);
  });
});
