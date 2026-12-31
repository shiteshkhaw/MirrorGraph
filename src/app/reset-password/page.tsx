"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/client";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

function getPasswordStrength(value: string): {
  score: number;
  label: string;
} {
  if (!value) return { score: 0, label: "" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"] as const;
  return { score, label: labels[score] ?? "Weak" };
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const safeNext = getSafeRedirectPath(searchParams.get("next"), "/today");
  const strength = getPasswordStrength(password);

  const mismatch = confirm.length > 0 && password !== confirm;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message ?? "Could not update your password.");
        return;
      }

      setDone(true);
      window.setTimeout(() => {
        router.push(safeNext);
        router.refresh();
      }, 1800);
    } catch {
      setError("Could not update your password. Please try again.");
    } finally {
      setSubmitting(false);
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
                <KeyRound className="size-6" aria-hidden="true" />
              </span>
              <p className="font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.15] text-text">
                Choose a new password,{" "}
                <span className="italic text-muted">in peace.</span>
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel mx-auto w-full max-w-md rounded-[20px] p-6 sm:p-8 lg:col-span-6 lg:max-w-lg">
          <header className="mb-6 flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-pill border border-[var(--color-stage-1)]/45 bg-surface px-3.5 py-1 text-sm font-medium text-[var(--color-stage-1)]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Secure reset
            </span>
            <h1 className="text-text">Set a new password</h1>
            <p className="text-base leading-relaxed text-muted">
              Pick something memorable only to you. Passwords are hashed by
              Supabase and never stored in plain text.
            </p>
          </header>

          {done ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: EASE_STANDARD }}
              role="status"
              className="flex flex-col gap-3 rounded-card border border-[var(--color-stage-3)]/45 bg-surface-elevated p-5"
            >
              <p className="text-base leading-relaxed text-text">
                Password updated. Redirecting you to your space now...
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="new-password"
                  className="text-sm font-medium text-text"
                >
                  New password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="new-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                    suppressHydrationWarning
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-4 pr-12 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1 inline-flex min-h-10 min-w-10 items-center justify-center rounded-pill text-muted transition-colors hover:text-text"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {password.length > 0 ? (
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="grid flex-1 grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={`h-1 rounded-pill transition-colors ${
                            strength.score >= level
                              ? strength.score >= 3
                                ? "bg-[var(--color-stage-3)]"
                                : "bg-[var(--color-stage-1)]"
                              : "bg-border"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-muted">{strength.label}</span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="confirm-password"
                  className="text-sm font-medium text-text"
                >
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  name="confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  suppressHydrationWarning
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  placeholder="Repeat your password"
                  className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-4 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                />
                {mismatch ? (
                  <p role="alert" className="text-sm text-[var(--color-stage-2)]">
                    Passwords do not match.
                  </p>
                ) : null}
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-4 text-sm text-text"
                >
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={submitting}
                className="min-h-12 w-full bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
              >
                {submitting ? "Updating..." : "Update password"}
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
