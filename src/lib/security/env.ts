import "server-only";

/**
 * Environment variable validation. Called at startup (via `instrumentation.ts`)
 * to fail fast if required secrets are missing. Never logs secret values.
 */

export interface EnvValidationResult {
  ok: boolean;
  missing: string[];
  warnings: string[];
}

const REQUIRED_PUBLIC = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"] as const;
const REQUIRED_SERVER = ["SUPABASE_SERVICE_ROLE_KEY", "FREE_AI_API_KEY"] as const;
const OPTIONAL_SERVER = ["RESEND_API_KEY", "TURNSTILE_SECRET_KEY"] as const;

export function validateEnvironment(): EnvValidationResult {
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const key of REQUIRED_PUBLIC) {
    if (!process.env[key]?.trim()) {
      missing.push(key);
    }
  }
  for (const key of REQUIRED_SERVER) {
    if (!process.env[key]?.trim()) {
      missing.push(key);
    }
  }
  for (const key of OPTIONAL_SERVER) {
    if (!process.env[key]?.trim()) {
      warnings.push(`${key} is not set — related features will be disabled.`);
    }
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL.trim();
    if (!url.startsWith("https://")) {
      warnings.push("NEXT_PUBLIC_SUPABASE_URL should use HTTPS in production.");
    }
  }

  return { ok: missing.length === 0, missing, warnings };
}