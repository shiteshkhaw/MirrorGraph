import { NextResponse } from "next/server";
import { z } from "zod";
import { LoginEmailSchema } from "@/lib/auth-validation";
import { trySendAuthEmailViaResend } from "@/lib/email/auth-emails";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile";

const ResetPasswordSchema = z.object({
  email: LoginEmailSchema,
  turnstileToken: z.string().trim().min(1, "Complete the verification check."),
  next: z.string().optional(),
});

const RESET_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 60_000,
} as const;

const NEUTRAL_RESET_MESSAGE =
  "If an account exists for that email, we sent a password reset link. Check your inbox and spam folder.";
const SERVER_ERROR_MESSAGE =
  "We could not send a reset link right now. Please try again in a moment.";

export async function POST(request: Request) {
  const clientIp = getClientIpFromRequest(request);
  const rateLimit = checkRateLimit(`reset:${clientIp}`, RESET_RATE_LIMIT);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many reset attempts. Please wait a minute before trying again." },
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
      { ok: false, error: "Enter a valid email address." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = ResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Enter a valid email address.";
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
      { ok: false, error: "Please complete the verification check and try again." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const safeNext = getSafeRedirectPath(parsed.data.next, "/today");
  const origin = new URL(request.url).origin;
  const emailRedirectTo = `${origin}/auth/reset-password/callback?next=${encodeURIComponent(safeNext)}`;

  try {
    // Send branded reset email via Resend when configured
    const resendAttempt = await trySendAuthEmailViaResend({
      type: "recovery",
      email,
      origin,
      safeNext,
    });

    if (resendAttempt.handled) {
      if (!resendAttempt.ok) {
        if (resendAttempt.status === 429) {
          return NextResponse.json(
            { ok: false, error: "Too many reset attempts. Please wait a minute before trying again." },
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
        { ok: true, message: NEUTRAL_RESET_MESSAGE },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Fallback to Supabase built-in recovery email
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: emailRedirectTo,
    });

    if (error) {
      if (
        error.code === "over_email_send_rate_limit" ||
        error.status === 429
      ) {
        return NextResponse.json(
          { ok: false, error: "Too many reset attempts. Please wait a minute before trying again." },
          { status: 429, headers: { "Cache-Control": "no-store" } }
        );
      }
      if (typeof error.status === "number" && error.status >= 500) {
        return NextResponse.json(
          { ok: false, error: SERVER_ERROR_MESSAGE },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }
      // Neutral anti-enumeration response
      return NextResponse.json(
        { ok: true, message: NEUTRAL_RESET_MESSAGE },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, message: NEUTRAL_RESET_MESSAGE },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: SERVER_ERROR_MESSAGE },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
