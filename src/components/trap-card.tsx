"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { MirrorCoachDrawer } from "@/components/mirror-coach-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Lesson, StageMeta } from "@/lib/curriculum";
import {
  getLessonReflectionMeta,
  splitTrapIntoBeats,
} from "@/lib/lesson-experience";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

type CaughtAnswer = "yes" | "no";
type MirrorWhen = "today" | "this-week" | "cant-remember";
type CommitmentChoice = "try-today" | "maybe-later" | "not-for-me";
type StepIndex = 1 | 2 | 3;

const MIRROR_OPTIONS: readonly { id: MirrorWhen; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "this-week", label: "This week" },
  { id: "cant-remember", label: "I can't remember" },
];

const COMMITMENT_OPTIONS: readonly {
  id: CommitmentChoice;
  label: string;
  completionCopy: string;
}[] = [
  {
    id: "try-today",
    label: "I'll try this today",
    completionCopy:
      "You noticed a pattern and chose one small shift. That's the first step.",
  },
  {
    id: "maybe-later",
    label: "Maybe later",
    completionCopy:
      "You noticed a pattern. Keeping it quietly in mind still counts.",
  },
  {
    id: "not-for-me",
    label: "Not for me",
    completionCopy:
      "You paused, looked closely, and chose what fits you. That's noticing too.",
  },
];

const STEP_LIST: readonly { id: StepIndex; label: string; anchor: string }[] = [
  { id: 1, label: "The Trap", anchor: "trap" },
  { id: 2, label: "The Insight", anchor: "insight" },
  { id: 3, label: "The Challenge", anchor: "challenge" },
];

export interface TrapCardProps {
  lesson: Lesson;
  stageMeta: StageMeta;
  headingLevel?: "h1" | "h2";
  layout?: "page" | "embedded";
  previousLesson?: { id: string; skill: string };
  nextLesson?: { id: string; skill: string };
}

export function TrapCard({
  lesson,
  stageMeta,
  headingLevel = "h1",
  layout = "page",
  previousLesson,
  nextLesson,
}: TrapCardProps) {
  const beats = React.useMemo(
    () => splitTrapIntoBeats(lesson.trap),
    [lesson.trap]
  );
  const reflection = React.useMemo(
    () => getLessonReflectionMeta(lesson),
    [lesson]
  );

  const [revealedBeats, setRevealedBeats] = React.useState(1);
  const [caughtAnswer, setCaughtAnswer] = React.useState<CaughtAnswer | null>(
    null
  );
  const [mirrorWhen, setMirrorWhen] = React.useState<MirrorWhen | null>(null);
  const [commitment, setCommitment] = React.useState<CommitmentChoice | null>(
    null
  );
  const [showFramework, setShowFramework] = React.useState(false);
  const [coachOpen, setCoachOpen] = React.useState(false);

  const HeadingTag = headingLevel;
  const allBeatsRevealed = revealedBeats >= beats.length;
  const insightVisible = caughtAnswer !== null;
  const challengeVisible = mirrorWhen !== null;
  const isComplete = commitment !== null;

  // Keyboard shortcut: ArrowRight advances Trap scene beats when not typing
  React.useEffect(() => {
    if (layout !== "page" || allBeatsRevealed || coachOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setRevealedBeats((count) => Math.min(beats.length, count + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [layout, allBeatsRevealed, coachOpen, beats.length]);

  const currentStage: StepIndex = isComplete
    ? 3
    : challengeVisible
      ? 3
      : insightVisible
        ? 2
        : 1;

  const hasStarted =
    revealedBeats > 1 ||
    caughtAnswer !== null ||
    mirrorWhen !== null ||
    commitment !== null;

  const stageNumeral = String(stageMeta.stage).padStart(2, "0");

  function handleReplay() {
    setRevealedBeats(1);
    setCaughtAnswer(null);
    setMirrorWhen(null);
    setCommitment(null);
    setShowFramework(false);
  }

  function handleCommitment(choice: CommitmentChoice) {
    setCommitment(choice);
    if (choice === "try-today") {
      void fetch("/api/drills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          attempted: true,
        }),
      }).catch(() => {
        // Silently keep local completion when offline or signed out.
      });
    }
  }

  function jumpToStep(stepId: StepIndex) {
    const el = document.getElementById(`${lesson.id}-${STEP_LIST[stepId - 1].anchor}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const selectedCommitmentMeta = COMMITMENT_OPTIONS.find(
    (option) => option.id === commitment
  );

  const insightLeadIn =
    caughtAnswer === "yes"
      ? "That is deeply familiar — here is what your brain is doing behind the scenes."
      : "Even when it shows up quietly, here is what the brain tends to do in moments like this.";

  const insightWords = lesson.insight.split(" ");

  const stepMapContent = (
    <nav aria-label="Lesson steps" className="flex flex-col gap-1.5">
      {STEP_LIST.map((step) => {
        const completed =
          (step.id === 1 && insightVisible) ||
          (step.id === 2 && challengeVisible) ||
          (step.id === 3 && isComplete);
        const reachable =
          step.id === 1 ||
          (step.id === 2 && insightVisible) ||
          (step.id === 3 && challengeVisible);
        const isCurrent = !isComplete && currentStage === step.id;

        return (
          <button
            key={step.id}
            type="button"
            disabled={!reachable}
            onClick={() => jumpToStep(step.id)}
            aria-current={isCurrent ? "step" : undefined}
            className={
              isCurrent
                ? "flex min-h-11 items-center gap-3 rounded-card border border-[var(--stage-accent)]/55 bg-surface-elevated px-3.5 text-left text-sm font-semibold text-text transition-colors"
                : reachable
                  ? "flex min-h-11 items-center gap-3 rounded-card border border-transparent px-3.5 text-left text-sm font-medium text-text transition-colors hover:bg-surface-elevated/70"
                  : "flex min-h-11 cursor-default items-center gap-3 rounded-card border border-transparent px-3.5 text-left text-sm text-muted opacity-65"
            }
          >
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-pill border text-sm font-medium"
              style={
                completed
                  ? {
                      backgroundColor: "var(--stage-accent)",
                      borderColor: "var(--stage-accent)",
                      color: "var(--color-surface-elevated)",
                    }
                  : isCurrent
                    ? {
                        borderColor: "var(--stage-accent)",
                        color: "var(--stage-accent)",
                      }
                    : {
                        borderColor: "var(--color-border-strong)",
                        color: "var(--color-muted)",
                      }
              }
            >
              {completed ? (
                <Check className="size-3.5" />
              ) : (
                step.id
              )}
            </span>
            <span>{step.label}</span>
          </button>
        );
      })}
    </nav>
  );

  const mainCard = (
    <Card
      className="glass-panel gap-0 overflow-hidden rounded-[20px] p-0"
      style={
        {
          "--stage-accent": stageMeta.accentVar,
        } as React.CSSProperties
      }
      data-stage={stageMeta.stage}
      data-lesson-id={lesson.id}
    >
      {layout === "embedded" ? (
        <CardHeader className="gap-4 border-b border-border p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-[var(--stage-accent)]/50 bg-surface-elevated text-[var(--stage-accent)]"
              >
                Stage {stageMeta.stage} · {stageMeta.title}
              </Badge>
              <Badge variant="secondary" className="text-muted">
                {lesson.id}
              </Badge>
            </div>
            {hasStarted ? (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-pill px-3 text-sm text-muted transition-colors hover:bg-surface-elevated hover:text-text"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Replay
              </button>
            ) : (
              <span className="text-sm text-muted">
                Step {currentStage} of 3
              </span>
            )}
          </div>
          <HeadingTag className="font-[family-name:var(--font-display)] text-[2rem] font-normal leading-[1.08] tracking-[-0.015em] text-text">
            {lesson.skill}
          </HeadingTag>
        </CardHeader>
      ) : null}

      <CardContent className="gap-7 p-6 md:p-8">
        {/* 1. Trap as visual quote-style scene cards */}
        <section
          aria-labelledby={`${lesson.id}-trap`}
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 id={`${lesson.id}-trap`} className="text-text">
              1. The Trap
            </h3>
            {beats.length > 1 ? (
              <span className="text-sm text-muted">
                Scene {Math.min(revealedBeats, beats.length)} of {beats.length}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            {beats.slice(0, revealedBeats).map((beat, index) => (
              <motion.blockquote
                key={`${lesson.id}-beat-${index}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_STANDARD }}
                className="flex flex-col gap-2 rounded-card border border-border border-l-[3px] p-5 sm:p-6"
                style={{
                  borderLeftColor: "var(--stage-accent)",
                  backgroundColor:
                    "color-mix(in srgb, var(--stage-accent) 6%, var(--color-surface-elevated))",
                }}
              >
                <span
                  className="text-sm font-medium"
                  style={{ color: "var(--stage-accent)" }}
                >
                  Scene {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[1.0625rem] leading-relaxed text-text sm:text-[1.125rem]">
                  {beat}
                </p>
              </motion.blockquote>
            ))}
          </div>
        </section>

        {/* 1b. "Caught yourself?" question before Insight */}
        <AnimatePresence initial={false}>
          {allBeatsRevealed ? (
            <motion.section
              key="caught-question"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_STANDARD }}
              aria-labelledby={`${lesson.id}-caught`}
              className="flex flex-col gap-3 border-t border-border pt-6"
            >
              <span className="text-sm font-medium text-[var(--stage-accent)]">
                Caught yourself?
              </span>
              <p
                id={`${lesson.id}-caught`}
                className="font-[family-name:var(--font-display)] text-[1.45rem] leading-[1.2] text-text"
              >
                {reflection.caughtQuestion}
              </p>

              <div
                role="radiogroup"
                aria-label="Have you experienced this?"
                className="flex flex-wrap gap-2.5 pt-1"
              >
                {(
                  [
                    { id: "yes", label: "Yes, all the time" },
                    { id: "no", label: "Not really" },
                  ] as const
                ).map((option) => {
                  const selected = caughtAnswer === option.id;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => setCaughtAnswer(option.id)}
                      className={
                        selected
                          ? "inline-flex min-h-11 items-center gap-2 rounded-pill border border-[var(--stage-accent)] bg-[var(--stage-accent)] px-5 text-sm font-medium text-surface-elevated transition-colors"
                          : "inline-flex min-h-11 items-center gap-2 rounded-pill border border-border-strong bg-surface-elevated px-5 text-sm font-medium text-text transition-colors hover:border-[var(--stage-accent)]"
                      }
                    >
                      {option.label}
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        {/* 2. Insight — "What your brain is doing" + split diagram + footnote framework */}
        <AnimatePresence initial={false}>
          {insightVisible ? (
            <motion.section
              key="insight"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE_STANDARD }}
              aria-labelledby={`${lesson.id}-insight`}
              className="flex flex-col gap-5 border-t border-border pt-6"
            >
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-[var(--stage-accent)]">
                  What your brain is doing
                </span>
                <h3 id={`${lesson.id}-insight`} className="text-text">
                  2. The Insight
                </h3>
                <p className="text-sm text-muted">{insightLeadIn}</p>
              </div>

              <div
                aria-label="What happened versus what your brain added"
                className="grid grid-cols-1 gap-4 rounded-card border border-border bg-bg p-5 sm:grid-cols-2"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted">
                    What happened
                  </span>
                  <p className="text-base leading-relaxed text-text">
                    {reflection.whatHappened}
                  </p>
                </div>
                <div className="flex flex-col gap-1 border-t border-border pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <span className="text-sm font-medium text-[var(--stage-accent)]">
                    What your brain added
                  </span>
                  <p className="text-base leading-relaxed text-text">
                    {reflection.brainAdded}
                  </p>
                </div>
              </div>

              <p
                aria-label={lesson.insight}
                className="text-base leading-relaxed text-text"
              >
                {insightWords.map((word, idx) => (
                  <motion.span
                    key={`${lesson.id}-w-${idx}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(idx * 0.012, 0.35),
                      ease: EASE_STANDARD,
                    }}
                  >
                    {word}
                    {idx < insightWords.length - 1 ? " " : ""}
                  </motion.span>
                ))}
              </p>

              {/* Framework tucked cleanly into a footnote/toggle */}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={showFramework}
                  title={`Framework: ${lesson.framework}`}
                  onClick={() => setShowFramework((open) => !open)}
                  className="inline-flex w-fit items-center gap-1.5 text-sm text-muted underline-offset-4 transition-colors hover:text-text hover:underline"
                >
                  <Info className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Source note</span>
                </button>
                {showFramework ? (
                  <p className="text-sm text-muted">
                    Framework: {lesson.framework}
                  </p>
                ) : null}
              </div>

              {/* 2b. One-tap Mirror Check */}
              <div className="flex flex-col gap-3 border-t border-border pt-5">
                <span className="text-sm font-medium text-muted">
                  Mirror check
                </span>
                <p className="font-[family-name:var(--font-display)] text-[1.35rem] leading-snug text-text">
                  When did you last do this?
                </p>
                <div
                  role="radiogroup"
                  aria-label="When did you last do this?"
                  className="flex flex-wrap gap-2.5"
                >
                  {MIRROR_OPTIONS.map((option) => {
                    const selected = mirrorWhen === option.id;
                    return (
                      <motion.button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        whileTap={{ scale: 0.985 }}
                        transition={{ duration: 0.12 }}
                        onClick={() => setMirrorWhen(option.id)}
                        className={
                          selected
                            ? "inline-flex min-h-11 items-center rounded-pill border border-[var(--stage-accent)] bg-[var(--stage-accent)] px-4 text-sm font-medium text-surface-elevated transition-colors"
                            : "inline-flex min-h-11 items-center rounded-pill border border-border-strong bg-surface-elevated px-4 text-sm font-medium text-text transition-colors hover:border-[var(--stage-accent)]"
                        }
                      >
                        {option.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        {/* 3. Challenge as a gentle choice-based commitment */}
        <AnimatePresence initial={false}>
          {challengeVisible ? (
            <motion.section
              key="challenge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE_STANDARD }}
              aria-labelledby={`${lesson.id}-challenge`}
              className="flex flex-col gap-4 rounded-card border border-[var(--stage-accent)]/55 bg-bg p-5 sm:p-6"
            >
              <div className="flex flex-col gap-1.5">
                <h3 id={`${lesson.id}-challenge`} className="text-text">
                  3. Under-2-Minute Challenge
                </h3>
                <p className="text-base leading-relaxed text-text">
                  {lesson.challenge}
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label="Choose what fits you"
                className="flex flex-col gap-2 pt-1"
              >
                {COMMITMENT_OPTIONS.map((option) => {
                  const selected = commitment === option.id;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => handleCommitment(option.id)}
                      className={
                        selected
                          ? "flex min-h-11 w-full items-center gap-3 rounded-card border border-[var(--stage-accent)] bg-surface-elevated px-4 text-left text-base font-medium text-text transition-colors"
                          : "flex min-h-11 w-full items-center gap-3 rounded-card border border-border bg-surface px-4 text-left text-base text-muted transition-colors hover:border-border-strong hover:text-text"
                      }
                    >
                      <span
                        aria-hidden="true"
                        className={
                          selected
                            ? "flex size-5 shrink-0 items-center justify-center rounded-sm border border-[var(--stage-accent)] bg-[var(--stage-accent)] text-surface-elevated"
                            : "size-5 shrink-0 rounded-sm border border-border-strong bg-bg"
                        }
                      >
                        {selected ? <Check className="size-3.5" /> : null}
                      </span>
                      <span>{option.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        {/* 4. Gentle completion moment */}
        <AnimatePresence initial={false}>
          {isComplete && selectedCommitmentMeta ? (
            <motion.div
              key={`complete-${lesson.id}`}
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_STANDARD }}
              className="flex flex-col items-center gap-4 border-t border-border pt-6 text-center"
            >
              <div className="relative flex size-14 items-center justify-center">
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.75, opacity: 0.55 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.9, ease: EASE_STANDARD }}
                  className="absolute inset-0 rounded-pill border border-[var(--stage-accent)]"
                />
                <span className="flex size-12 items-center justify-center rounded-pill border border-[var(--stage-accent)]/60 bg-surface-elevated">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="size-6 text-[var(--stage-accent)]"
                  >
                    <motion.path
                      d="M5 12.5l4.2 4.2L19 7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.1,
                        ease: EASE_STANDARD,
                      }}
                    />
                  </svg>
                </span>
              </div>

              <p className="max-w-md font-[family-name:var(--font-display)] text-[1.45rem] leading-snug text-text">
                {selectedCommitmentMeta.completionCopy}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </CardContent>

      {/* Fixed consistent bottom action bar */}
      <CardFooter className="flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-elevated/90 px-6 py-4 md:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {previousLesson ? (
            <Link
              href={`/lesson/${previousLesson.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border-strong bg-bg px-4 text-sm font-medium text-muted transition-colors hover:text-text"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Link>
          ) : hasStarted ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleReplay}
              className="min-h-11 bg-bg"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Replay
            </Button>
          ) : (
            <span className="text-sm text-muted">
              Not clinical therapy.
            </span>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCoachOpen(true)}
            className="min-h-10 bg-bg hover:border-[var(--stage-accent)]"
          >
            <MessageSquareText className="size-4" aria-hidden="true" />
            Mirror Coach
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {!allBeatsRevealed ? (
            <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
              <Button
                type="button"
                onClick={() =>
                  setRevealedBeats((count) => Math.min(beats.length, count + 1))
                }
                className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
              >
                Next moment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </motion.div>
          ) : isComplete && nextLesson ? (
            <Link
              href={`/lesson/${nextLesson.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-[var(--stage-accent)] px-6 text-sm font-medium text-surface-elevated transition-opacity hover:opacity-92"
            >
              Next: {nextLesson.skill}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : isComplete ? (
            <Link
              href="/path"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border-strong bg-bg px-6 text-sm font-medium text-text transition-colors hover:border-[var(--stage-accent)]"
            >
              Return to Path
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="text-sm text-muted">
              {!insightVisible
                ? "Choose an option above"
                : !challengeVisible
                  ? "Pick your Mirror check"
                  : "Pick a commitment above"}
            </span>
          )}
        </div>
      </CardFooter>
    </Card>
  );

  const coachDrawer = (
    <MirrorCoachDrawer
      open={coachOpen}
      onClose={() => setCoachOpen(false)}
      lessonId={lesson.id}
      lessonSkill={lesson.skill}
    />
  );

  if (layout === "embedded") {
    return (
      <MotionConfig reducedMotion="user">
        {mainCard}
        {coachDrawer}
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {coachDrawer}
      <div
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(280px,340px)_minmax(0,720px)] lg:gap-12"
        style={{ "--stage-accent": stageMeta.accentVar } as React.CSSProperties}
      >
        {/* Sticky left editorial rail */}
        <aside className="relative flex flex-col gap-6 pt-2 lg:sticky lg:top-10">
          {/* Decorative oversized stage numeral behind the header */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -left-3 select-none font-[family-name:var(--font-display)] text-[9rem] leading-none font-normal opacity-[0.12] md:text-[10rem]"
            style={{ color: "var(--stage-accent)" }}
          >
            {stageNumeral}
          </span>

          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-[var(--stage-accent)]/50 bg-surface-elevated text-[var(--stage-accent)]"
              >
                Stage {stageMeta.stage} · {stageMeta.title}
              </Badge>
              <Badge variant="secondary" className="text-muted">
                {lesson.id}
              </Badge>
            </div>

            <HeadingTag className="font-[family-name:var(--font-display)] text-[2.4rem] font-normal leading-[1.06] tracking-[-0.02em] text-text md:text-[2.75rem]">
              {lesson.skill}
            </HeadingTag>

            <p className="text-sm text-muted">
              Self-reflection skill practice, not clinical therapy.
            </p>
          </div>

          {/* Vertical step map */}
          <div className="relative z-10 border-t border-border pt-5">
            {stepMapContent}
          </div>

          {/* Quiet Up Next preview */}
          {nextLesson ? (
            <div className="relative z-10 border-t border-border pt-5">
              <span className="text-sm text-muted">Up next</span>
              <Link
                href={`/lesson/${nextLesson.id}`}
                className="mt-1 flex items-center justify-between gap-2 text-sm font-medium text-text transition-colors hover:text-[var(--stage-accent)]"
              >
                <span className="truncate">
                  {nextLesson.id} · {nextLesson.skill}
                </span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          ) : null}

          {hasStarted ? (
            <div className="relative z-10">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill px-2 text-sm text-muted transition-colors hover:text-text"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Replay lesson
              </button>
            </div>
          ) : null}
        </aside>

        {/* Wider right reading column (~720px) */}
        <div className="w-full min-w-0">{mainCard}</div>
      </div>
    </MotionConfig>
  );
}
