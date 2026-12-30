"use client";

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { ResendEmailButton } from "@/components/resend-email-button";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { Button } from "@/components/ui/button";
import { validateLoginEmail } from "@/lib/auth-validation";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

const NEUTRAL_RESET_MESSAGE =
  "If an account exists for that email, we sent a password reset link. Check your inbox and spam folder.";
const TURNSTILE_REQUIRED_MESSAGE =
  "Please complete the verification check before continuing.";
const SERVER_ERROR_MESSAGE =
  "We could not send a reset link right now. Please try again in a moment.";

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function RequestResetPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null
  );
  const [resetSignal, setResetSignal] = React.useState(0);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [requestError, setRequestError] = React.useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = React.useState<
    string | null
  >(null);
  const [isPending, setIsPending] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setRequestError(null);

    const parsed = validateLoginEmail(email);
    if (!parsed.success) {
      setValidationError(parsed.error);
      setResetSignal((count) => count + 1);
      return;
    }

    if (!turnstileToken) {
      setRequestError(TURNSTILE_REQUIRED_MESSAGE);
      setResetSignal((count) => count + 1);
      return;
    }

    setIsPending(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: parsed.email,
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        setRequestError(data?.error ?? SERVER_ERROR_MESSAGE);
        return;
      }

      setConfirmationMessage(data?.message ?? NEUTRAL_RESET_MESSAGE);
    } catch {
      setRequestError(SERVER_ERROR_MESSAGE);
    } finally {
      setIsPending(false);
      setResetSignal((count) => count + 1);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-6 py-10 md:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="hidden overflow-hidden rounded-[20px] border border-border-strong bg-surface shadow-[var(--shadow-card)] lg:col-span-6 lg:block">
          <div className="relative aspect-[4/3] w-full">
            <div
              aria-hidden="true"
              className="ambient-hero-glow pointer-events-none absolute inset-0"
            />
            <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
              <span className="inline-flex size-12 items-center justify-center rounded-card border border-border-strong bg-surface-elevated text-[var(--color-stage-1)]">
                <Mail className="size-6" aria-hidden="true" />
              </span>
              <p className="font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.15] text-text">
                Reset gently,{" "}
                <span className="italic text-muted">no questions asked.</span>
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel mx-auto w-full max-w-md rounded-[20px] p-6 sm:p-8 lg:col-span-6 lg:max-w-lg">
          <header className="mb-6 flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-pill border border-[var(--color-stage-1)]/45 bg-surface px-3.5 py-1 text-sm font-medium text-[var(--color-stage-1)]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Password reset
            </span>
            <h1 className="text-text">Forgot your password?</h1>
            <p className="text-base leading-relaxed text-muted">
              Enter your email and we will send you a secure one-time reset link.
            </p>
          </header>

          {confirmationMessage ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: EASE_STANDARD }}
              role="status"
              className="flex flex-col gap-4 rounded-card border border-[var(--stage-accent)]/45 bg-surface-elevated p-5"
            >
              <p className="text-base leading-relaxed text-text">
                {confirmationMessage}
              </p>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmationMessage(null);
                    setEmail("");
                    setRequestError(null);
                  }}
                  className="min-h-11"
                >
                  Use another email
                </Button>
              </div>
              <ResendEmailButton
                email={email}
                type="recovery"
                label="Resend reset link"
              />
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="reset-email"
                  className="text-sm font-medium text-text"
                >
                  Email address
                </label>
                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  suppressHydrationWarning
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (validationError) setValidationError(null);
                    if (requestError) setRequestError(null);
                  }}
                  aria-invalid={validationError ? "true" : undefined}
                  aria-describedby={validationError ? "reset-email-error" : undefined}
                  placeholder="you@example.com"
                  className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-4 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                />
                {validationError ? (
                  <p
                    id="reset-email-error"
                    role="alert"
                    className="text-sm text-[var(--color-stage-2)]"
                  >
                    {validationError}
                  </p>
                ) : null}
              </div>

              <TurnstileWidget
                siteKey={turnstileSiteKey}
                resetSignal={resetSignal}
                onTokenChange={setTurnstileToken}
              />

              {requestError ? (
                <p
                  role="alert"
                  className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-4 text-sm text-text"
                >
                  {requestError}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={isPending}
                className="min-h-12 w-full bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
              >
                {isPending ? "Sending link..." : "Send reset link"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>

              <p className="text-center text-sm text-muted">
                Remembered it?{" "}
                <Link
                  href="/login"
                  className="underline underline-offset-4 hover:text-text"
                >
                  Back to sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}
