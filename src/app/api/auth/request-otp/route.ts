import { NextResponse } from "next/server";
import { z } from "zod";
import { LoginEmailSchema } from "@/lib/auth-validation";
import { trySendAuthEmailViaResend } from "@/lib/email/auth-emails";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile";

const RequestOtpSchema = z.object({
  email: LoginEmailSchema,
  turnstileToken: z.string().trim().min(1, "Complete the verification check."),
  next: z.string().optional(),
  mode: z.enum(["signin", "signup"]).optional().default("signin"),
  displayName: z
    .string()
    .trim()
    .max(40, "Name must be 40 characters or fewer.")
    .optional(),
});

const OTP_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 60_000,
} as const;

const SIGNIN_CONFIRMATION =
  "If an account exists for that email, a sign-in link is on its way. Check your inbox and spam folder.";
const SIGNUP_CONFIRMATION =
  "If that email is valid, we sent a link to create your account and sign in. Check your inbox and spam folder.";
const TURNSTILE_FAILED_MESSAGE =
  "Please complete the verification check and try again.";
const RATE_LIMIT_MESSAGE =
  "Too many link requests. Please wait a minute before trying again.";
const SERVER_ERROR_MESSAGE =
  "We could not send a link right now. Please try again in a moment.";

export async function POST(request: Request) {
  const clientIp = getClientIpFromRequest(request);
  const rateLimit = checkRateLimit(`otp:${clientIp}`, OTP_RATE_LIMIT);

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
      { ok: false, error: "Enter a valid email address." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = RequestOtpSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Enter a valid email address.";
    return NextResponse.json(
      { ok: false, error: firstIssue },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Always verify Turnstile server-side before calling Supabase signInWithOtp.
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
  const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
  const isSignUp = parsed.data.mode === "signup";

  try {
    const email = parsed.data.email.toLowerCase();

    // Send branded email via Resend when configured (with service role key)
    const resendAttempt = await trySendAuthEmailViaResend({
      type: isSignUp ? "signup" : "magiclink",
      email,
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
        {
          ok: true,
          message: isSignUp ? SIGNUP_CONFIRMATION : SIGNIN_CONFIRMATION,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Fallback to Supabase built-in OTP email
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo,
        ...(isSignUp && parsed.data.displayName
          ? { data: { display_name: parsed.data.displayName } }
          : {}),
      },
    });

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

    return NextResponse.json(
      {
        ok: true,
        message: isSignUp ? SIGNUP_CONFIRMATION : SIGNIN_CONFIRMATION,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: SERVER_ERROR_MESSAGE },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
