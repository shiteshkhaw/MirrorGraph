"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Copy,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CoachResponse } from "@/lib/coach";
import type { CrisisSupportPayload } from "@/lib/crisis";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

const LOADING_STEPS = [
  "Stripping private details before sending…",
  "Noticing the autopilot pattern…",
  "Drafting three calmer lenses…",
  "Shaping a small next rep…",
] as const;

const REFRAME_LABELS = ["Fact check", "Perspective", "Curiosity"] as const;

const SITUATION_STARTERS = [
  "Replayed a comment after a meeting",
  "Read too much into a short reply",
  "Put off a small task I dreaded",
] as const;

export interface MirrorCoachDrawerProps {
  open: boolean;
  onClose: () => void;
  lessonId: string;
  lessonSkill: string;
  initialSituation?: string;
  initialReaction?: string;
}

function MirrorCoachDrawerBody({
  onClose,
  lessonId,
  lessonSkill,
  initialSituation = "",
  initialReaction = "",
}: Omit<MirrorCoachDrawerProps, "open">) {
  const [situation, setSituation] = React.useState(initialSituation);
  const [defaultReaction, setDefaultReaction] = React.useState(initialReaction);
  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState(0);
  const [slowWait, setSlowWait] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = React.useState(false);
  const [result, setResult] = React.useState<CoachResponse | null>(null);
  const [crisisResult, setCrisisResult] =
    React.useState<CrisisSupportPayload | null>(null);

  const formRef = React.useRef<HTMLFormElement>(null);
  const resultRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  React.useEffect(() => {
    if (!loading) {
      return;
    }

    const stepInterval = window.setInterval(() => {
      setLoadingStep((prev) =>
        prev < LOADING_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 3200);

    const slowTimer = window.setTimeout(() => {
      setSlowWait(true);
    }, 6500);

    return () => {
      window.clearInterval(stepInterval);
      window.clearTimeout(slowTimer);
    };
  }, [loading]);

  async function submitReflection() {
    setError(null);
    setNeedsSignIn(false);
    setResult(null);
    setCrisisResult(null);
    setCopied(false);
    setLoadingStep(0);
    setSlowWait(false);

    if (situation.trim().length < 5) {
      setError("Describe the situation in a few words first.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          situation: situation.trim(),
          defaultReaction: defaultReaction.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | {
            coaching?: CoachResponse;
            error?: string;
            crisis?: boolean;
            message?: string;
            resources?: CrisisSupportPayload["resources"];
          }
        | null;

      if (response.status === 401) {
        setNeedsSignIn(true);
        setError("Sign in to use Mirror Coach.");
        return;
      }

      if (
        response.ok &&
        data?.crisis &&
        typeof data.message === "string" &&
        Array.isArray(data.resources)
      ) {
        setCrisisResult({
          crisis: true,
          message: data.message,
          resources: data.resources,
        });
        return;
      }

      if (!response.ok || !data?.coaching) {
        setError(
          data?.error ??
            "Mirror Coach could not respond right now. Please try again shortly."
        );
        return;
      }

      setResult(data.coaching);
      window.requestAnimationFrame(() => {
        if (typeof resultRef.current?.scrollIntoView === "function") {
          resultRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    } catch {
      setError(
        "Mirror Coach could not respond right now. Please try again shortly."
      );
    } finally {
      setLoading(false);
      setLoadingStep(0);
      setSlowWait(false);
    }
  }

  function handleAskCoach(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitReflection();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !loading) {
      event.preventDefault();
      void submitReflection();
    }
  }

  async function handleCopyNextRep() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.nextRep);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts; ignore silently.
    }
  }

  return (
    <motion.div
      initial={{ y: "100%", opacity: 0.85 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: "100%", opacity: 0.85 }}
      transition={{ duration: 0.28, ease: EASE_STANDARD }}
      className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-t-[24px] border border-b-0 border-border-strong bg-surface-elevated p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-popover)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="mx-auto h-1 w-10 rounded-pill bg-border-strong"
      />

      <header className="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--stage-accent)]">
              <Sparkles className="size-4" aria-hidden="true" />
              Mirror Coach · {lessonId}
            </span>
            <span className="inline-flex items-center gap-1 rounded-pill border border-border bg-bg px-2.5 py-0.5 text-sm text-muted">
              <ShieldCheck className="size-3.5 text-[var(--stage-accent)]" aria-hidden="true" />
              PII stripped
            </span>
          </div>
          <h2
            id="mirror-coach-title"
            className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-text"
          >
            {lessonSkill}
          </h2>
          <p className="text-sm text-muted">
            Runs only when you click Ask. Self-reflection tool, not clinical therapy.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close Mirror Coach drawer"
          onClick={onClose}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-pill border border-border bg-bg text-muted transition-colors hover:border-border-strong hover:text-text"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <form ref={formRef} onSubmit={handleAskCoach} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="coach-situation"
              className="text-sm font-medium text-text"
            >
              What happened?
            </label>
            <span className="text-sm text-muted">{situation.length}/500</span>
          </div>
          <textarea
            id="coach-situation"
            rows={3}
            maxLength={500}
            required
            value={situation}
            onChange={(event) => setSituation(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe the moment briefly without sharing private contact details."
            className="w-full rounded-card border border-border-strong bg-bg px-3.5 py-2.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
          />
          {situation.length === 0 ? (
            <div className="flex flex-wrap gap-2">
              {SITUATION_STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => setSituation(starter)}
                  className="inline-flex min-h-9 items-center rounded-pill border border-border bg-surface px-3 text-sm text-muted transition-colors hover:border-border-strong hover:text-text"
                >
                  {starter}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="coach-reaction"
              className="text-sm font-medium text-text"
            >
              What was your default reaction?{" "}
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <span className="text-sm text-muted">
              {defaultReaction.length}/500
            </span>
          </div>
          <textarea
            id="coach-reaction"
            rows={2}
            maxLength={500}
            value={defaultReaction}
            onChange={(event) => setDefaultReaction(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="The thought, urge, or habit that kicked in."
            className="w-full rounded-card border border-border-strong bg-bg px-3.5 py-2.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-4 text-sm text-text"
          >
            <span>{error}</span>
            {needsSignIn ? (
              <Link
                href={`/login?next=/lesson/${lessonId}`}
                className="inline-flex min-h-10 items-center rounded-pill bg-[var(--stage-accent)] px-4 text-sm font-medium text-surface-elevated"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            disabled={loading}
            className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
          >
            <MessageSquareText className="size-4" aria-hidden="true" />
            {loading ? "Reflecting…" : "Ask Mirror Coach"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-11 bg-bg"
          >
            Close
          </Button>
          <span className="ml-auto hidden text-sm text-muted sm:inline">
            Ctrl+Enter to ask
          </span>
        </div>
      </form>

      {loading ? (
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE_STANDARD }}
          aria-live="polite"
          aria-label="Generating reflection"
          className="flex flex-col gap-4 rounded-[16px] border border-border-strong bg-bg p-5"
        >
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--stage-accent)]">
              <Sparkles className="size-4 animate-pulse" aria-hidden="true" />
              {LOADING_STEPS[loadingStep]}
            </span>
            {slowWait ? (
              <p className="text-sm text-muted">
                Waiting on Free.ai GPU capacity — this sometimes takes 15–20 seconds.
              </p>
            ) : null}
          </div>
          <div aria-hidden="true" className="flex flex-col gap-2.5">
            <div className="h-3.5 w-3/4 animate-pulse rounded-pill bg-surface" />
            <div className="h-3.5 w-full animate-pulse rounded-pill bg-surface" />
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <div className="h-14 animate-pulse rounded-card bg-surface" />
              <div className="h-14 animate-pulse rounded-card bg-surface" />
              <div className="h-14 animate-pulse rounded-card bg-surface" />
            </div>
          </div>
        </motion.section>
      ) : null}

      {crisisResult ? (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_STANDARD }}
          aria-label="Crisis support resources"
          className="flex flex-col gap-4 rounded-[16px] border border-border-strong bg-bg p-5"
        >
          <p className="text-base leading-relaxed text-text">
            {crisisResult.message}
          </p>
          <ul className="flex flex-col gap-2">
            {crisisResult.resources.map((resource) => (
              <li
                key={`${resource.region}-${resource.name}`}
                className="flex flex-col gap-0.5 rounded-card border border-border bg-surface p-3.5 text-sm"
              >
                <span className="font-semibold text-text">
                  {resource.region} · {resource.name}
                </span>
                <span className="text-base text-text">{resource.contact}</span>
                <span className="text-muted">{resource.note}</span>
              </li>
            ))}
          </ul>
        </motion.section>
      ) : null}

      {result ? (
        <motion.section
          ref={resultRef}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_STANDARD }}
          aria-label="Mirror Coach response"
          className="flex flex-col gap-5 rounded-[16px] border border-[var(--stage-accent)]/45 bg-bg p-5"
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[var(--stage-accent)]">
              Possible blind spot
            </span>
            <p className="text-base leading-relaxed text-text">
              {result.blindSpot}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-border pt-4">
            <span className="text-sm font-medium text-muted">
              Three calmer reframes
            </span>
            <ol className="flex flex-col gap-2">
              {result.reframes.map((reframe, index) => (
                <li
                  key={index}
                  className="flex flex-col gap-1 rounded-card border border-border bg-surface p-3.5 text-base leading-relaxed text-text"
                >
                  <span className="text-sm font-medium text-[var(--stage-accent)]">
                    0{index + 1} · {REFRAME_LABELS[index] ?? "Lens"}
                  </span>
                  <span>{reframe}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--stage-accent)]">
                Next small rep
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyNextRep()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-sm text-text transition-colors hover:border-border-strong"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-[var(--stage-accent)]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      Copy rep
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof formRef.current?.scrollIntoView === "function") {
                      formRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-bg px-3 text-sm text-muted transition-colors hover:border-border-strong hover:text-text"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Refine
                </button>
              </div>
            </div>
            <p className="rounded-card border border-[var(--stage-accent)]/35 bg-surface-elevated p-3.5 text-base leading-relaxed text-text">
              {result.nextRep}
            </p>
          </div>
        </motion.section>
      ) : null}
    </motion.div>
  );
}

export function MirrorCoachDrawer({
  open,
  onClose,
  lessonId,
  lessonSkill,
  initialSituation = "",
  initialReaction = "",
}: MirrorCoachDrawerProps) {
  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mirror-coach-title"
        >
          <motion.button
            type="button"
            aria-label="Close Mirror Coach"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-text/30 backdrop-blur-[2px]"
          />
          <MirrorCoachDrawerBody
            key={`${lessonId}-${initialSituation}-${initialReaction}`}
            onClose={onClose}
            lessonId={lessonId}
            lessonSkill={lessonSkill}
            initialSituation={initialSituation}
            initialReaction={initialReaction}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
