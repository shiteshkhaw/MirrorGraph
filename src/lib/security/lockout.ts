import "server-only";

/**
 * Account lockout to mitigate brute-force and credential-stuffing attacks.
 * Tracks failed attempts per identifier (email/IP) in-memory. For production
 * at scale, replace the in-memory store with Redis.
 */

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RESET_AFTER_MS = 60 * 60 * 1000; // 1 hour (full cleanup of old entries)

interface LockoutEntry {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

const store = new Map<string, LockoutEntry>();
const MAX_KEYS = 10_000;

function prune(now: number): void {
  if (store.size < MAX_KEYS) return;
  for (const [key, entry] of store) {
    if (now - entry.firstFailureAt > RESET_AFTER_MS) {
      store.delete(key);
      if (store.size < MAX_KEYS) return;
    }
  }
  if (store.size >= MAX_KEYS) {
    const first = store.keys().next().value;
    if (first !== undefined) store.delete(first);
  }
}

export interface LockoutStatus {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
}

export function checkLockout(identifier: string, now = Date.now()): LockoutStatus {
  const entry = store.get(identifier);
  if (!entry) {
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: LOCKOUT_THRESHOLD };
  }

  // Full cleanup: entry is older than 1 hour — wipe it.
  if (now >= entry.firstFailureAt + RESET_AFTER_MS) {
    store.delete(identifier);
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: LOCKOUT_THRESHOLD };
  }

  // Account is currently locked.
  if (entry.lockedUntil > 0 && now < entry.lockedUntil) {
    return {
      locked: true,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }

  // Lockout expired but still within 1-hour window — reset counter for a fresh attempt.
  if (entry.lockedUntil > 0 && now >= entry.lockedUntil) {
    store.delete(identifier);
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: LOCKOUT_THRESHOLD };
  }

  // Not locked, within window — show remaining attempts.
  const remaining = Math.max(0, LOCKOUT_THRESHOLD - entry.failures);
  return { locked: false, retryAfterSeconds: 0, remainingAttempts: remaining };
}

export function recordFailure(identifier: string, now = Date.now()): LockoutStatus {
  prune(now);
  const existing = store.get(identifier);

  if (!existing || now >= existing.firstFailureAt + RESET_AFTER_MS) {
    const entry: LockoutEntry = {
      failures: 1,
      firstFailureAt: now,
      lockedUntil: 0,
    };
    store.set(identifier, entry);
    return {
      locked: false,
      retryAfterSeconds: 0,
      remainingAttempts: LOCKOUT_THRESHOLD - 1,
    };
  }

  const failures = existing.failures + 1;
  const lockedUntil =
    failures >= LOCKOUT_THRESHOLD ? now + LOCKOUT_WINDOW_MS : 0;
  const entry: LockoutEntry = {
    failures,
    firstFailureAt: existing.firstFailureAt,
    lockedUntil,
  };
  store.set(identifier, entry);

  if (lockedUntil > 0) {
    return { locked: true, retryAfterSeconds: Math.ceil(LOCKOUT_WINDOW_MS / 1000), remainingAttempts: 0 };
  }
  return {
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, LOCKOUT_THRESHOLD - failures),
  };
}

export function resetLockout(identifier: string): void {
  store.delete(identifier);
}

export const __resetLockoutForTests = (): void => {
  store.clear();
};