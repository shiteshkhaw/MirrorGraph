import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validatePasswordPolicy } from "@/lib/security/password";

describe("password policy", () => {
  it("accepts strong passwords", () => {
    expect(validatePasswordPolicy("CorrectHorseBatteryStaple").ok).toBe(true);
    expect(validatePasswordPolicy("Str0ng&P@ssw0rd!").ok).toBe(true);
  });

  it("rejects short passwords", () => {
    const r = validatePasswordPolicy("abc123");
    expect(r.ok).toBe(false);
    expect(r.errors.some((e) => e.includes("8 characters"))).toBe(true);
  });

  it("rejects common passwords", () => {
    const r = validatePasswordPolicy("password");
    expect(r.ok).toBe(false);
  });

  it("rejects overly long passwords", () => {
    const r = validatePasswordPolicy("a".repeat(129));
    expect(r.ok).toBe(false);
    expect(r.errors.some((e) => e.includes("128"))).toBe(true);
  });

  it("rejects whitespace-only", () => {
    const r = validatePasswordPolicy("   ");
    expect(r.ok).toBe(false);
  });
});
