import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validateEnvironment } from "@/lib/security/env";

describe("environment validation", () => {
  const orig = process.env;

  beforeEach(() => {
    process.env = { ...orig };
  });

  afterEach(() => {
    process.env = orig;
  });

  it("passes when all required vars present", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
    process.env.FREE_AI_API_KEY = "ai";
    const r = validateEnvironment();
    expect(r.ok).toBe(true);
    expect(r.missing).toEqual([]);
  });

  it("reports missing required vars", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const r = validateEnvironment();
    expect(r.ok).toBe(false);
    expect(r.missing).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(r.missing).toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("warns on http supabase url", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
    process.env.FREE_AI_API_KEY = "ai";
    const r = validateEnvironment();
    expect(r.warnings.some((w) => w.includes("HTTPS"))).toBe(true);
  });
});

