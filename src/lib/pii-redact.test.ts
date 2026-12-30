import { describe, expect, it } from "vitest";
import { redactPii } from "@/lib/pii-redact";

describe("redactPii", () => {
  it("strips emails, phone numbers, and street addresses", () => {
    const raw =
      "Email me at jane.doe@example.com or call +91 98765 43210 or 555-123-4567 near 221B Baker Street, Apt 4.";
    const redacted = redactPii(raw);

    expect(redacted).not.toContain("jane.doe@example.com");
    expect(redacted).not.toContain("98765 43210");
    expect(redacted).not.toContain("555-123-4567");
    expect(redacted).not.toContain("221B Baker Street");
    expect(redacted).toContain("[EMAIL]");
    expect(redacted).toContain("[PHONE]");
    expect(redacted).toContain("[ADDRESS]");
  });

  it("strips introduced names, relational names, and known profile names", () => {
    const raw =
      "My name is Rahul Sharma and I argued with Priya after my boss Vikram interrupted me. Shitesh felt frustrated.";
    const redacted = redactPii(raw, { knownNames: ["Shitesh"] });

    expect(redacted).not.toContain("Rahul");
    expect(redacted).not.toContain("Sharma");
    expect(redacted).not.toContain("Priya");
    expect(redacted).not.toContain("Vikram");
    expect(redacted).not.toContain("Shitesh");
    expect(redacted).toContain("[NAME]");
  });

  it("preserves normal reflection language and day/month words", () => {
    const raw =
      "On Monday I paused before replying and wrote down one counter-fact.";
    expect(redactPii(raw)).toBe(raw);
  });
});
