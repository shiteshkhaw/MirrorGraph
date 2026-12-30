"use client";

import * as React from "react";
import { RotateCw } from "lucide-react";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { Button } from "@/components/ui/button";

export type ResendEmailType =
  | "signup"
  | "magiclink"
  | "recovery"
  | "email_change";

export interface ResendEmailButtonProps {
  email: string;
  type: ResendEmailType;
  next?: string;
  cooldownSeconds?: number;
  label?: string;
}

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ResendEmailButton({
  email,
  type,
  next,
  cooldownSeconds = 60,
  label = "Resend email",
}: ResendEmailButtonProps) {
  const [secondsLeft, setSecondsLeft] = React.useState(cooldownSeconds);
  const [showVerification, setShowVerification] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null
  );
  const [resetSignal, setResetSignal] = React.useState(0);
  const [isPending, setIsPending] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  async function handleResend() {
    setErrorMessage(null);
    setStatusMessage(null);

    if (!showVerification) {
      setShowVerification(true);
      return;
    }

    if (!turnstileToken) {
      setErrorMessage("Please complete the verification check first.");
      return;
    }

    setIsPending(true);
    try {
      const response = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          type,
          turnstileToken,
          ...(next ? { next } : {}),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        setErrorMessage(
          data?.error ?? "Could not resend the email right now. Try again shortly."
        );
        return;
      }

      setStatusMessage(data?.message ?? "A fresh email is on its way.");
      setShowVerification(false);
      setTurnstileToken(null);
      setSecondsLeft(cooldownSeconds);
    } catch {
      setErrorMessage(
        "Could not resend the email right now. Try again shortly."
      );
    } finally {
      setIsPending(false);
      setResetSignal((count) => count + 1);
    }
  }

  const isCoolingDown = secondsLeft > 0;

  return (
    <div className="flex flex-col gap-3 border-t border-border/70 pt-4">
      <p className="text-sm text-muted">
        Didn&apos;t receive it? Check spam or request a new link.
      </p>

      {showVerification && !isCoolingDown ? (
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          resetSignal={resetSignal}
          onTokenChange={setTurnstileToken}
        />
      ) : null}

      {statusMessage ? (
        <p role="status" className="text-sm font-medium text-[var(--stage-accent)]">
          {statusMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-[var(--color-stage-2)]">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isCoolingDown || isPending}
          onClick={handleResend}
          className="min-h-11"
        >
          <RotateCw
            className={`size-4 ${isPending ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {isPending
            ? "Resending..."
            : isCoolingDown
              ? `Resend in ${secondsLeft}s`
              : showVerification
                ? `Confirm & ${label.toLowerCase()}`
                : label}
        </Button>
      </div>
    </div>
  );
}
