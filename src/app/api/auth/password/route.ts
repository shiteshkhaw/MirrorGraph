import { NextResponse } from "next/server";
import { z } from "zod";
import { LoginEmailSchema } from "@/lib/auth-validation";
import { trySendAuthEmailViaResend } from "@/lib/email/auth-emails";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { checkLockout, recordFailure, resetLockout } from "@/lib/security/lockout";
import { verifyTurnstileToken } from "@/lib/turnstile";

const PasswordAuthSchema = z.object({
  mode: z.enum(["signin", "signup"]),
  email: LoginEmailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  displayName: z
    .string()
    .trim()
    .max(40, "Name must be 40 characters or fewer.")
    .optional(),
  turnstileToken: z.string().trim().min(1, "Complete the verification check."),
  next: z.string().optional(),
});

const AUTH_RATE_LIMIT = {
  maxRequests: 10,
  windowMs: 60_000,
} as const;

const INVALID_CREDENTIALS_MESSAGE =
  "Email or password did not match. Please try again or use a magic link.";
const SIGNUP_CHECK_EMAIL_MESSAGE =
  "Account created. Check your inbox to confirm your email before signing in.";
const TURNSTILE_FAILED_MESSAGE =
  "Please complete the verification check and try again.";
const RATE_LIMIT_MESSAGE =
  "Too many attempts. Please wait a minute before trying again.";
const SERVER_ERROR_MESSAGE =
  "Authentication is temporarily unavailable. Please try again in a moment.";

export async function POST(request: Request) {
  const clientIp = getClientIpFromRequest(request);
  const rateLimit = checkRateLimit(`pwd:${clientIp}`, AUTH_RATE_LIMIT);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: RATE_LIMIT_MESSAGE },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = PasswordAuthSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Check your email and password.";
    return NextResponse.json(
      { ok: false, error: firstIssue },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const turnstileResult = await verifyTurnstileToken(
    parsed.data.turnstileToken,
    clientIp === "unknown" ? null : clientIp
  );

  if (!turnstileResult.success) {
    return NextResponse.json(
      { ok: false, error: TURNSTILE_FAILED_MESSAGE },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const safeNext = getSafeRedirectPath(parsed.data.next, "/today");
  const origin = new URL(request.url).origin;
  const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

  try {
    const supabase = await createClient();

    if (parsed.data.mode === "signin") {
      const lockoutId = `pwd:fail:${email}`;
      const lockoutStatus = checkLockout(lockoutId);
      if (lockoutStatus.locked) {
        return NextResponse.json(
          {
            ok: false,
            error: RATE_LIMIT_MESSAGE,
            retryAfterSeconds: lockoutStatus.retryAfterSeconds,
          },
          { status: 429, headers: { "Cache-Control": "no-store" } }
        );
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: parsed.data.password,
      });

      if (error) {
        recordFailure(lockoutId);
        recordFailure(`pwd:fail:${clientIp}`);
        if (error.status === 429) {
          return NextResponse.json(
            { ok: false, error: RATE_LIMIT_MESSAGE },
            { status: 429, headers: { "Cache-Control": "no-store" } }
          );
        }
        return NextResponse.json(
          { ok: false, error: INVALID_CREDENTIALS_MESSAGE },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      resetLockout(lockoutId);
      resetLockout(`pwd:fail:${clientIp}`);

      return NextResponse.json(
        { ok: true, redirectTo: safeNext },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Sign up with email + password: send branded confirmation email via Resend when configured
    const resendAttempt = await trySendAuthEmailViaResend({
      type: "signup",
      email,
      password: parsed.data.password,
      displayName: parsed.data.displayName,
      origin,
      safeNext,
    });

    if (resendAttempt.handled) {
      if (!resendAttempt.ok) {
        if (resendAttempt.status === 429) {
          return NextResponse.json(
            { ok: false, error: RATE_LIMIT_MESSAGE },
            { status: 429, headers: { "Cache-Control": "no-store" } }
          );
        }
        if (typeof resendAttempt.status === "number" && resendAttempt.status >= 500) {
          return NextResponse.json(
            { ok: false, error: SERVER_ERROR_MESSAGE },
            { status: 500, headers: { "Cache-Control": "no-store" } }
          );
        }
      }
      return NextResponse.json(
        { ok: true, message: SIGNUP_CHECK_EMAIL_MESSAGE },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Fallback to Supabase built-in email when RESEND_API_KEY or service role key is unset
    const { data, error } = await supabase.auth.signUp({
      email,
      password: parsed.data.password,
      options: {
        emailRedirectTo,
        ...(parsed.data.displayName
          ? { data: { display_name: parsed.data.displayName } }
          : {}),
      },
    });

    if (error) {
      if (error.status === 429 || error.code === "over_email_send_rate_limit") {
        return NextResponse.json(
          { ok: false, error: RATE_LIMIT_MESSAGE },
          { status: 429, headers: { "Cache-Control": "no-store" } }
        );
      }
      if (typeof error.status === "number" && error.status >= 500) {
        return NextResponse.json(
          { ok: false, error: SERVER_ERROR_MESSAGE },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }
      // Keep neutral response for existing/invalid email cases to avoid enumeration
      return NextResponse.json(
        { ok: true, message: SIGNUP_CHECK_EMAIL_MESSAGE },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // If email confirmations are disabled in Supabase, session is active immediately
    if (data.session) {
      return NextResponse.json(
        { ok: true, redirectTo: safeNext },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, message: SIGNUP_CHECK_EMAIL_MESSAGE },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: SERVER_ERROR_MESSAGE },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
