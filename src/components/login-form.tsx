"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { ResendEmailButton } from "@/components/resend-email-button";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { validateLoginEmail } from "@/lib/auth-validation";
import { getSafeRedirectPath } from "@/lib/safe-redirect";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

const NEUTRAL_SIGNIN_CONFIRMATION =
  "If an account exists for that email, a sign-in link is on its way. Check your inbox and spam folder.";
const NEUTRAL_SIGNUP_CONFIRMATION =
  "If that email is valid, we sent a link to create your account and sign in. Check your inbox and spam folder.";
const TURNSTILE_REQUIRED_MESSAGE =
  "Please complete the verification check before continuing.";
const SERVER_ERROR_MESSAGE =
  "We could not complete that request right now. Please try again in a moment.";

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export type AuthMode = "signin" | "signup";
export type AuthMethod = "magic" | "password";

export interface LoginFormProps {
  initialMode?: AuthMode;
}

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

export function LoginForm({ initialMode = "signin" }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = React.useState<AuthMode>(initialMode);
  const [method, setMethod] = React.useState<AuthMethod>("password");
  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null
  );
  const [resetSignal, setResetSignal] = React.useState(0);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [requestError, setRequestError] = React.useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = React.useState<
    string | null
  >(null);
  const [isPending, setIsPending] = React.useState(false);

  const safeNext = getSafeRedirectPath(searchParams.get("next"), "/today");
  const callbackError = searchParams.get("error") === "auth_callback_failed";
  const isSignUp = mode === "signup";
  const isPassword = method === "password";
  const strength = getPasswordStrength(password);

  function resetFeedback() {
    setValidationError(null);
    setPasswordError(null);
    setRequestError(null);
    setConfirmationMessage(null);
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    resetFeedback();
    setResetSignal((count) => count + 1);
  }

  function switchMethod(nextMethod: AuthMethod) {
    setMethod(nextMethod);
    resetFeedback();
    setResetSignal((count) => count + 1);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setPasswordError(null);
    setRequestError(null);

    const parsed = validateLoginEmail(email);
    if (!parsed.success) {
      setValidationError(parsed.error);
      setResetSignal((count) => count + 1);
      return;
    }

    if (isPassword && password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    if (!turnstileToken) {
      setRequestError(TURNSTILE_REQUIRED_MESSAGE);
      setResetSignal((count) => count + 1);
      return;
    }

    setIsPending(true);
    try {
      const endpoint = isPassword
        ? "/api/auth/password"
        : "/api/auth/request-otp";
      const payload = isPassword
        ? {
            mode,
            email: parsed.email,
            password,
            turnstileToken,
            next: safeNext,
            ...(isSignUp && displayName.trim()
              ? { displayName: displayName.trim() }
              : {}),
          }
        : {
            email: parsed.email,
            turnstileToken,
            next: safeNext,
            mode,
            ...(isSignUp && displayName.trim()
              ? { displayName: displayName.trim() }
              : {}),
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        redirectTo?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        setRequestError(data?.error ?? SERVER_ERROR_MESSAGE);
        return;
      }

      if (data?.redirectTo) {
        router.push(data.redirectTo);
        router.refresh();
        return;
      }

      setConfirmationMessage(
        data?.message ??
          (isSignUp ? NEUTRAL_SIGNUP_CONFIRMATION : NEUTRAL_SIGNIN_CONFIRMATION)
      );
    } catch {
      setRequestError(SERVER_ERROR_MESSAGE);
    } finally {
      setIsPending(false);
      // Turnstile tokens are single-use; reset the widget after every submission.
      setResetSignal((count) => count + 1);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="glass-panel flex flex-col gap-6 rounded-[20px] p-6 sm:p-8">
        {/* Segmented Sign in / Sign up tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1 rounded-pill border border-border bg-surface p-1"
        >
          {(
            [
              { id: "signin", label: "Sign in" },
              { id: "signup", label: "Sign up" },
            ] as const
          ).map((tab) => {
            const selected = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchMode(tab.id)}
                className="relative min-h-11 rounded-pill text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {selected ? (
                  <motion.span
                    layoutId="authModePill"
                    transition={{ duration: 0.24, ease: EASE_STANDARD }}
                    className="absolute inset-0 rounded-pill border border-border-strong bg-surface-elevated shadow-sm"
                  />
                ) : null}
                <span
                  className={
                    selected
                      ? "relative z-10 text-text"
                      : "relative z-10 text-muted hover:text-text"
                  }
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-[var(--stage-accent)]/45 bg-surface text-[var(--stage-accent)]"
            >
              {isPassword ? "Email & password" : "Passwordless magic link"}
            </Badge>
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              <ShieldCheck
                className="size-3.5 text-[var(--stage-accent)]"
                aria-hidden="true"
              />
              RLS protected
            </span>
          </div>
          <h1 className="text-text">
            {isSignUp ? "Create your space" : "Welcome back"}
          </h1>
          <p className="text-base leading-relaxed text-muted">
            {isSignUp
              ? isPassword
                ? "Start free with an email and password, or switch to a one-time magic link."
                : "Start free with your email. We will send a one-time link to open your private account."
              : isPassword
                ? "Sign in to your private MirrorGraph space with your email and password."
                : "Enter your email to receive a one-time sign-in link. No password to remember."}
          </p>
        </header>

        {/* Secondary method switcher: Password vs Magic link */}
        <div
          role="tablist"
          aria-label="Sign-in method"
          className="flex items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isPassword}
            onClick={() => switchMethod("password")}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-pill border px-3.5 text-sm font-medium transition-colors ${
              isPassword
                ? "border-[var(--stage-accent)]/60 bg-surface-elevated text-text"
                : "border-border bg-bg text-muted hover:border-border-strong hover:text-text"
            }`}
          >
            <KeyRound className="size-3.5" aria-hidden="true" />
            Password
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isPassword}
            onClick={() => switchMethod("magic")}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-pill border px-3.5 text-sm font-medium transition-colors ${
              !isPassword
                ? "border-[var(--stage-accent)]/60 bg-surface-elevated text-text"
                : "border-border bg-bg text-muted hover:border-border-strong hover:text-text"
            }`}
          >
            <Mail className="size-3.5" aria-hidden="true" />
            Magic link
          </button>
        </div>

        {callbackError && !confirmationMessage && !requestError ? (
          <p
            role="alert"
            className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-4 text-sm text-text"
          >
            That link could not be verified or has expired. Request a new link
            below.
          </p>
        ) : null}

        {requestError && !confirmationMessage ? (
          <p
            role="alert"
            className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-4 text-sm text-text"
          >
            {requestError}
          </p>
        ) : null}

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
                  setPassword("");
                  setRequestError(null);
                }}
                className="min-h-11"
              >
                Use another email
              </Button>
            </div>
            <ResendEmailButton
              email={email}
              type={isSignUp ? "signup" : "magiclink"}
              next={safeNext}
              label={
                isSignUp
                  ? "Resend verification email"
                  : "Resend sign-in link"
              }
            />
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {isSignUp ? (
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="signup-name"
                  className="text-sm font-medium text-text"
                >
                  First name{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="signup-name"
                  name="displayName"
                  type="text"
                  autoComplete="given-name"
                  maxLength={40}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="How should we greet you?"
                  className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-4 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-text"
              >
                Email address
              </label>
              {/* Browser extensions can inject attributes onto email inputs before hydration. */}
              <input
                id="login-email"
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
                aria-describedby={validationError ? "login-email-error" : undefined}
                placeholder="you@example.com"
                className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-4 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
              />
              {validationError ? (
                <p
                  id="login-email-error"
                  role="alert"
                  className="text-sm text-[var(--color-stage-2)]"
                >
                  {validationError}
                </p>
              ) : null}
            </div>

            {isPassword ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-medium text-text"
                  >
                    Password
                  </label>
                  {!isSignUp ? (
                    <button
                      type="button"
                      onClick={() => switchMethod("magic")}
                      className="text-sm text-muted underline-offset-4 transition-colors hover:text-text hover:underline"
                    >
                      Use magic link instead
                    </button>
                  ) : null}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    required
                    minLength={8}
                    maxLength={128}
                    suppressHydrationWarning
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (passwordError) setPasswordError(null);
                      if (requestError) setRequestError(null);
                    }}
                    aria-invalid={passwordError ? "true" : undefined}
                    aria-describedby={
                      passwordError ? "login-password-error" : undefined
                    }
                    placeholder={
                      isSignUp ? "At least 8 characters" : "Enter your password"
                    }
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

                    {isSignUp ? (
                      <div className="flex flex-col gap-2 pt-1">
                        <span className="text-xs font-medium text-muted">
                          Password strength
                        </span>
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

                {passwordError ? (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="text-sm text-[var(--color-stage-2)]"
                  >
                    {passwordError}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="flex items-center justify-end pt-1">
              <Link
                href="/reset-password/request"
                className="text-sm text-muted underline-offset-4 transition-colors hover:text-[var(--stage-accent)]"
              >
                Forgot password?
              </Link>
            </div>

            <TurnstileWidget
              siteKey={turnstileSiteKey}
              resetSignal={resetSignal}
              onTokenChange={setTurnstileToken}
            />

            <Button
              type="submit"
              disabled={isPending}
              className="min-h-12 w-full bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
            >
              {isPending
                ? isPassword
                  ? isSignUp
                    ? "Creating account..."
                    : "Signing in..."
                  : isSignUp
                    ? "Creating link..."
                    : "Sending link..."
                : isPassword
                  ? isSignUp
                    ? "Create free account"
                    : "Sign in"
                  : isSignUp
                    ? "Send sign-up link"
                    : "Send sign-in link"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>

            <p className="text-center text-sm text-muted">
              By continuing, you agree to our{" "}
              <Link
                href="/terms"
                className="underline underline-offset-4 hover:text-text"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="underline underline-offset-4 hover:text-text"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </MotionConfig>
  );
}
