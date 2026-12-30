import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/lib/safe-redirect";

describe("getSafeRedirectPath", () => {
  it("allows safe relative app paths", () => {
    expect(getSafeRedirectPath("/")).toBe("/");
    expect(getSafeRedirectPath("/log")).toBe("/log");
    expect(getSafeRedirectPath("/circle")).toBe("/circle");
    expect(getSafeRedirectPath("/lesson/s1-03")).toBe("/lesson/s1-03");
    expect(getSafeRedirectPath("/lesson/s1-03?step=2")).toBe(
      "/lesson/s1-03?step=2"
    );
    expect(getSafeRedirectPath("%2Flog")).toBe("/log");
  });

  it("rejects protocol-relative, encoded, backslash, and scheme redirects", () => {
    expect(getSafeRedirectPath("//evil.com")).toBe("/");
    expect(getSafeRedirectPath("%2F%2Fevil.com")).toBe("/");
    expect(getSafeRedirectPath("/%2Fevil.com")).toBe("/");
    expect(getSafeRedirectPath("/%5Cevil.com")).toBe("/");
    expect(getSafeRedirectPath("/\\evil.com")).toBe("/");
    expect(getSafeRedirectPath("/log\\evil")).toBe("/");
    expect(getSafeRedirectPath("javascript:alert(1)")).toBe("/");
    expect(getSafeRedirectPath("%6Aavascript:alert(1)")).toBe("/");
    expect(getSafeRedirectPath("https://evil.com")).toBe("/");
    expect(getSafeRedirectPath("http://evil.com/log")).toBe("/");
  });

  it("rejects empty, malformed, whitespace-padded, and control-char inputs", () => {
    expect(getSafeRedirectPath(null)).toBe("/");
    expect(getSafeRedirectPath(undefined)).toBe("/");
    expect(getSafeRedirectPath("")).toBe("/");
    expect(getSafeRedirectPath(" /log")).toBe("/");
    expect(getSafeRedirectPath("/log\r\n")).toBe("/");
    expect(getSafeRedirectPath("%E0%A4%A")).toBe("/");
    expect(getSafeRedirectPath("//evil.com", "/path")).toBe("/path");
  });
});
