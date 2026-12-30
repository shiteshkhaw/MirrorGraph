import { NextResponse } from "next/server";
import { z } from "zod";
import { LoginEmailSchema } from "@/lib/auth-validation";
import { trySendAuthEmailViaResend } from "@/lib/email/auth-emails";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const ResendEmailSchema = z.object({
  email: LoginEmailSchema,
  type: z.enum(["signup", "magiclink", "recovery", "email_change"]),
  turnstileToken: z.string().trim().min(1, "Complete the verification check."),
  next: z.string().optional(),
});

const RESEND_IP_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 60_000,
} as const;

const RESEND_EMAIL_RATE_LIMIT = {
  maxRequests: 3,
  windowMs: 180_000,
} as const;

const NEUTRAL_MESSAGES: Record<z.infer<typeof ResendEmailSchema>["type"], string> =
  {
    signup:
      "If that email is waiting for confirmation, we sent a fresh verification link. Check your inbox and spam folder.",
    magiclink:
      "If an account exists for that email, we sent a fresh sign-in link. Check your inbox and spam folder.",
    recovery:
      "If an account exists for that email, we sent a fresh password reset link. Check your inbox and spam folder.",
    email_change:
      "If an email change is pending for that address, we sent a fresh confirmation link. Check your inbox and spam folder.",
  };

const TURNSTILE_FAILED_MESSAGE =
  "Please complete the verification check and try again.";
const RATE_LIMIT_MESSAGE =
  "Too many resend requests. Please wait a minute before trying again.";
const SERVER_ERROR_MESSAGE =
  "We could not resend the email right now. Please try again in a moment.";

export async function POST(request: Request) {
  const clientIp = getClientIpFromRequest(request);
  const ipLimit = checkRateLimit(`resend-ip:${clientIp}`, RESEND_IP_RATE_LIMIT);

  if (!ipLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: RATE_LIMIT_MESSAGE },
      {
        status: 429,
        headers: {
          "Retry-After": String(ipLimit.retryAfterSeconds),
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

  const parsed = ResendEmailSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Enter a valid email address.";
    return NextResponse.json(
      { ok: false, error: firstIssue },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const emailLimit = checkRateLimit(
    `resend-email:${parsed.data.type}:${email}`,
    RESEND_EMAIL_RATE_LIMIT
  );

  if (!emailLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: RATE_LIMIT_MESSAGE },
      {
        status: 429,
        headers: {
          "Retry-After": String(emailLimit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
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

  const safeNext = getSafeRedirectPath(parsed.data.next, "/today");
  const origin = new URL(request.url).origin;
  const callbackRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
  const resetRedirectTo = `${origin}/auth/reset-password/callback?next=${encodeURIComponent(safeNext)}`;

  try {
    // Send branded email via Resend when configured (with service role key)
    const resendAttempt = await trySendAuthEmailViaResend({
      type: parsed.data.type,
      email,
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
        { ok: true, message: NEUTRAL_MESSAGES[parsed.data.type] },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Fallback to Supabase built-in email mailer
    const supabase = await createClient();
    let error: { code?: string; status?: number } | null = null;

    switch (parsed.data.type) {
      case "signup": {
        const res = await supabase.auth.resend({
          type: "signup",
          email,
          options: { emailRedirectTo: callbackRedirectTo },
        });
        error = res.error;
        break;
      }
      case "email_change": {
        const res = await supabase.auth.resend({
          type: "email_change",
          email,
          options: { emailRedirectTo: callbackRedirectTo },
        });
        error = res.error;
        break;
      }
      case "magiclink": {
        const res = await supabase.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: callbackRedirectTo,
          },
        });
        error = res.error;
        break;
      }
      case "recovery": {
        const res = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: resetRedirectTo,
        });
        error = res.error;
        break;
      }
    }

    if (error) {
      if (
        error.code === "over_email_send_rate_limit" ||
        error.status === 429
      ) {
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
    }

    // Neutral anti-enumeration response
    return NextResponse.json(
      { ok: true, message: NEUTRAL_MESSAGES[parsed.data.type] },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: SERVER_ERROR_MESSAGE },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
