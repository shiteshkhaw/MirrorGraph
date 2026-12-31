import "server-only";

/**
 * Password policy for MirrorGraph accounts.
 * Enforces minimum strength requirements matching NIST SP 800-63B
 * (length + common-password rejection). Never enforce arbitrary
 * composition rules (uppercase, digits, symbols) — those reduce usability.
 */

const COMMON_PASSWORDS = new Set([
  "password",
  "123456",
  "12345678",
  "qwerty",
  "abc123",
  "password1",
  "iloveyou",
  "admin",
  "welcome",
  "letmein",
  "monkey",
  "dragon",
  "master",
  "sunshine",
  "princess",
  "football",
  "shadow",
  "michael",
  "charlie",
  "superman",
]);

export interface PasswordPolicyResult {
  ok: boolean;
  errors: string[];
}

export function validatePasswordPolicy(password: string): PasswordPolicyResult {
  const errors: string[] = [];

  if (typeof password !== "string") {
    return { ok: false, errors: ["Password is required."] };
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (password.length > 128) {
    errors.push("Password must be 128 characters or fewer.");
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    errors.push("This password is too common. Please choose a stronger one.");
  }
  if (/^\s+$/.test(password)) {
    errors.push("Password cannot be only whitespace.");
  }

  return { ok: errors.length === 0, errors };
}