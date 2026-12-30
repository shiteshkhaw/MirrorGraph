"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { ArrowRight, Check, Compass, NotebookPen, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { SpotlightCard } from "@/components/ui/motion-primitives";
import type { Lesson, StageMeta } from "@/lib/curriculum";
import { getLessonForDayNumber, getLocalDayNumber } from "@/lib/today";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

export interface TodayViewProps {
  stageLessons: readonly Lesson[];
  stageMeta: StageMeta;
}

const emptySubscribe = () => () => {};
const getClientDayNumber = () => getLocalDayNumber(new Date());
const getServerDayNumber = () => null;

export function TodayView({ stageLessons, stageMeta }: TodayViewProps) {
  const dayNumber = React.useSyncExternalStore(
    emptySubscribe,
    getClientDayNumber,
    getServerDayNumber
  );
  const [placeholderOpen, setPlaceholderOpen] = React.useState(false);
  const [situation, setSituation] = React.useState("");
  const [defaultReaction, setDefaultReaction] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = React.useState(false);

  const lesson =
    dayNumber === null
      ? undefined
      : getLessonForDayNumber(stageLessons, dayNumber);

  async function handleQuickSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lesson) {
      return;
    }
    setSaveMessage(null);
    setNeedsSignIn(false);
    setSaving(true);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId: lesson.id,
          situation,
          defaultReaction,
        }),
      });

      if (res.status === 401) {
        setNeedsSignIn(true);
        setSaveMessage("Sign in to save this moment privately to your Log.");
        return;
      }

      if (!res.ok) {
        setSaveMessage("Could not save right now. Try again in a moment.");
        return;
      }

      setSituation("");
      setDefaultReaction("");
      setSaveMessage("Saved privately to your Log.");
    } catch {
      setSaveMessage("Could not save right now. Try again in a moment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-12"
        style={{ "--stage-accent": stageMeta.accentVar } as React.CSSProperties}
      >
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_STANDARD }}
          className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6"
        >
          <div className="flex flex-col gap-2">
            <h1 className="text-text">Today</h1>
            <p className="text-base text-muted">
              One small thing to notice today.
            </p>
          </div>
          <Badge
            variant="outline"
            className="border-[var(--stage-accent)]/45 bg-surface-elevated text-[var(--stage-accent)]"
          >
            Stage {stageMeta.stage} · {stageMeta.title}
          </Badge>
        </motion.header>

        {lesson ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.04, ease: EASE_STANDARD }}
          >
            <Card
              className="glass-panel min-h-[268px] gap-6 rounded-[20px] p-6 md:p-8"
              data-lesson-id={lesson.id}
            >
              <CardHeader className="gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-[var(--stage-accent)]/45 bg-surface-elevated text-[var(--stage-accent)]"
                  >
                    Stage {stageMeta.stage} · {stageMeta.title}
                  </Badge>
                  <Badge variant="secondary" className="text-muted">
                    {lesson.id}
                  </Badge>
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-[2rem] leading-[1.1] tracking-[-0.015em] text-text md:text-[2.4rem]">
                  {lesson.skill}
                </h2>
              </CardHeader>

              <CardContent className="gap-6">
                <p className="max-w-2xl text-base leading-relaxed text-text">
                  {lesson.challenge}
                </p>

                <div className="flex flex-wrap gap-3">
                  <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                    <Button
                      type="button"
                      aria-expanded={placeholderOpen}
                      aria-controls="caught-myself-placeholder"
                      onClick={() => setPlaceholderOpen((open) => !open)}
                      className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
                    >
                      Caught Myself
                    </Button>
                  </motion.div>

                  <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                    <Button asChild variant="outline" className="min-h-11 bg-surface-elevated">
                      <Link href={`/lesson/${lesson.id}`}>
                        Open full lesson
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </motion.div>
                </div>

                {placeholderOpen ? (
                  <motion.div
                    id="caught-myself-placeholder"
                    role="region"
                    aria-label="Caught Myself quick log"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EASE_STANDARD }}
                    className="flex flex-col gap-4 rounded-card border border-border-strong bg-bg p-5"
                  >
                    <p className="text-sm leading-relaxed text-muted">
                      Quick-log{" "}
                      <span className="font-medium text-text">
                        {lesson.id} · {lesson.skill}
                      </span>{" "}
                      privately to your Log. Nothing is sent until you click Save.
                    </p>
                    <form onSubmit={handleQuickSave} className="flex flex-col gap-3">
                      <input
                        type="text"
                        maxLength={280}
                        value={situation}
                        onChange={(event) => setSituation(event.target.value)}
                        placeholder="What happened? (optional)"
                        aria-label="Situation"
                        className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-3.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={280}
                        value={defaultReaction}
                        onChange={(event) =>
                          setDefaultReaction(event.target.value)
                        }
                        placeholder="Default reaction you noticed (optional)"
                        aria-label="Default reaction"
                        className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-3.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                      />

                      {saveMessage ? (
                        <div
                          role="status"
                          className="flex flex-wrap items-center gap-3 text-sm text-text"
                        >
                          {!needsSignIn &&
                          saveMessage.startsWith("Saved") ? (
                            <Check
                              className="size-4 text-[var(--stage-accent)]"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{saveMessage}</span>
                          {needsSignIn ? (
                            <Link
                              href="/login?next=/today"
                              className="font-medium text-[var(--stage-accent)] underline underline-offset-4"
                            >
                              Sign in
                            </Link>
                          ) : null}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap gap-3">
                        <Button
                          type="submit"
                          disabled={saving}
                          className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
                        >
                          <NotebookPen className="size-4" aria-hidden="true" />
                          {saving ? "Saving..." : "Save to Log"}
                        </Button>
                        <Button asChild variant="outline" className="min-h-11">
                          <Link href={`/log?skill=${lesson.id}`}>
                            Open Log
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setPlaceholderOpen(false)}
                          className="min-h-11"
                        >
                          <X className="size-4" aria-hidden="true" />
                          Close
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <Card
            aria-busy="true"
            aria-label="Loading today's micro-rep"
            className="glass-panel min-h-[268px] gap-6 rounded-[20px] p-6 md:p-8"
            data-testid="today-loading-card"
          >
            <CardHeader className="gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-[var(--stage-accent)]/45 bg-surface-elevated text-[var(--stage-accent)]"
                >
                  Stage {stageMeta.stage} · {stageMeta.title}
                </Badge>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-[2rem] leading-[1.1] text-muted">
                Preparing today&apos;s micro-rep
              </h2>
            </CardHeader>

            <CardContent className="gap-6">
              <CardDescription className="leading-relaxed">
                Selecting one Stage {stageMeta.stage} practice rep for today.
              </CardDescription>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  disabled
                  className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated opacity-50"
                >
                  Caught Myself
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled
                  className="min-h-11"
                >
                  Open full lesson
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Secondary editorial bento row */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: EASE_STANDARD }}
          aria-labelledby="today-how-heading"
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          <SpotlightCard
            accentColor={stageMeta.accentVar}
            className="flex flex-col justify-between gap-4 rounded-[20px] border border-border bg-surface p-6 lg:col-span-7"
          >
            <div className="relative z-10 flex flex-col gap-3">
              <h3 id="today-how-heading" className="text-text">
                How MirrorGraph works
              </h3>
              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-display)] text-[1.5rem] text-[var(--stage-accent)]">
                    01
                  </span>
                  <span className="text-sm font-semibold text-text">
                    Notice the Trap
                  </span>
                  <p className="text-sm leading-relaxed text-muted">
                    Spot the default reaction before jargon.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-display)] text-[1.5rem] text-[var(--stage-accent)]">
                    02
                  </span>
                  <span className="text-sm font-semibold text-text">
                    See the Pattern
                  </span>
                  <p className="text-sm leading-relaxed text-muted">
                    Read one calm behavioral insight.
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-display)] text-[1.5rem] text-[var(--stage-accent)]">
                    03
                  </span>
                  <span className="text-sm font-semibold text-text">
                    Run One Rep
                  </span>
                  <p className="text-sm leading-relaxed text-muted">
                    Try one under-2-minute shift.
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            accentColor={stageMeta.accentVar}
            className="flex flex-col overflow-hidden rounded-[20px] border border-border bg-surface lg:col-span-5"
          >
            <div className="relative aspect-[16/7] w-full">
              <Image
                src="/images/stages-path.jpg"
                alt="Six ascending frosted-glass and travertine steps representing the MirrorGraph Path"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 p-5">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted">Your Path</span>
                <p className="text-sm text-text">
                  {stageLessons.length} of {stageMeta.totalSkills} skills have
                  lessons in Stage 1
                </p>
              </div>
              <Button asChild variant="outline" className="min-h-11 w-fit bg-surface-elevated">
                <Link href="/path">
                  <Compass className="size-4" aria-hidden="true" />
                  Explore Path
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </SpotlightCard>
        </motion.section>
      </main>
    </MotionConfig>
  );
}
