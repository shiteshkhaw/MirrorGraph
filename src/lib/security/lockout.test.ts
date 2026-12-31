import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("server-only", () => ({}));
import {
  checkLockout,
  recordFailure,
  resetLockout,
  __resetLockoutForTests,
} from "@/lib/security/lockout";

describe("account lockout", () => {
  beforeEach(() => {
    __resetLockoutForTests();
  });

  it("allows attempts under threshold", () => {
    const status = checkLockout("user1", 1000);
    expect(status.locked).toBe(false);
    expect(status.remainingAttempts).toBe(5);
  });

  it("locks after 5 failures", () => {
    const now = 1000;
    for (let i = 0; i < 5; i++) {
      const s = recordFailure("user1", now);
      if (i < 4) expect(s.locked).toBe(false);
      else expect(s.locked).toBe(true);
    }
    const status = checkLockout("user1", now + 1000);
    expect(status.locked).toBe(true);
    expect(status.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after lockout window", () => {
    const now = 1000;
    for (let i = 0; i < 5; i++) recordFailure("user1", now);
    // Advance past the 15-minute lockout window
    const later = now + 15 * 60 * 1000 + 1000;
    const status = checkLockout("user1", later);
    expect(status.locked).toBe(false);
    expect(status.remainingAttempts).toBe(5);
  });

  it("clears on reset", () => {
    recordFailure("user1", 1000);
    resetLockout("user1");
    const status = checkLockout("user1", 1001);
    expect(status.locked).toBe(false);
    expect(status.remainingAttempts).toBe(5);
  });
});
