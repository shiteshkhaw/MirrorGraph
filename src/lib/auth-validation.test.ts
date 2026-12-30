import { describe, expect, it } from "vitest";
import { validateLoginEmail } from "@/lib/auth-validation";

describe("validateLoginEmail", () => {
  it("accepts valid emails, trims whitespace, and lowercases", () => {
    expect(validateLoginEmail("  Test.User@Example.COM  ")).toEqual({
      success: true,
      email: "test.user@example.com",
    });
  });

  it("rejects empty and whitespace-only values", () => {
    expect(validateLoginEmail("")).toEqual({
      success: false,
      error: "Enter your email address.",
    });
    expect(validateLoginEmail("   ")).toEqual({
      success: false,
      error: "Enter your email address.",
    });
  });

  it("rejects malformed email addresses", () => {
    for (const invalid of [
      "not-an-email",
      "missing@domain",
      "@example.com",
      "user name@example.com",
      "user@.com",
    ]) {
      const result = validateLoginEmail(invalid);
      expect(result.success).toBe(false);
    }
  });
});
