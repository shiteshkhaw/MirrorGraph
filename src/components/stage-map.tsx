import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type Lesson, type StageMeta } from "@/lib/curriculum";

export interface StageMapProps {
  stages: readonly StageMeta[];
  lessons: readonly Lesson[];
  unlockedStage?: number;
  completedLessonIds?: readonly string[];
}

export function StageMap({
  stages,
  lessons,
  unlockedStage = 1,
  completedLessonIds = [],
}: StageMapProps) {
  const completedSet = new Set(completedLessonIds);
  return (
    <div className="relative flex flex-col" data-testid="stage-map">
      {stages.map((stageMeta, index) => {
        const isUnlocked = stageMeta.stage <= unlockedStage;
        const isLast = index === stages.length - 1;
        const stageLessons = lessons.filter(
          (lesson) => lesson.stage === stageMeta.stage
        );
        const progressPercent = Math.round(
          (stageLessons.length / stageMeta.totalSkills) * 100
        );

        return (
          <div
            key={stageMeta.stage}
            className="relative flex gap-4 pb-6 last:pb-0 sm:gap-6"
          >
            {/* Left timeline rail + circular node */}
            <div className="relative flex w-9 shrink-0 flex-col items-center">
              <div
                aria-hidden="true"
                className="z-10 flex size-9 items-center justify-center rounded-pill border text-sm font-semibold"
                style={
                  isUnlocked
                    ? {
                        backgroundColor: stageMeta.accentVar,
                        borderColor: stageMeta.accentVar,
                        color: "var(--color-surface-elevated)",
                      }
                    : {
                        backgroundColor: "var(--color-surface)",
                        borderColor: "var(--color-border-strong)",
                        color: "var(--color-muted)",
                      }
                }
              >
                {isUnlocked ? (
                  stageMeta.stage
                ) : (
                  <Lock className="size-4" aria-hidden="true" />
                )}
              </div>

              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="mt-2 w-px flex-1"
                  style={{
                    backgroundColor: isUnlocked
                      ? stageMeta.accentVar
                      : "var(--color-border)",
                    opacity: isUnlocked ? 0.45 : 1,
                  }}
                />
              ) : null}
            </div>

            {/* Stage card */}
            <Card
              data-stage={stageMeta.stage}
              data-locked={String(!isUnlocked)}
              style={
                isUnlocked
                  ? ({
                      "--stage-accent": stageMeta.accentVar,
                      boxShadow: "var(--shadow-card)",
                    } as React.CSSProperties)
                  : undefined
              }
              className={
                isUnlocked
                  ? "flex-1 border-[var(--stage-accent)]/45 bg-surface p-6"
                  : "flex-1 border-border bg-bg/80 p-5 opacity-80"
              }
            >
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {isUnlocked ? (
                    <Badge
                      variant="outline"
                      className="border-[var(--stage-accent)]/50 bg-surface-elevated text-[var(--stage-accent)]"
                    >
                      Stage {stageMeta.stage} · Unlocked
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted">
                      <Lock className="size-3.5" aria-hidden="true" />
                      Stage {stageMeta.stage} · Locked
                    </Badge>
                  )}

                  <span className="text-sm text-muted">
                    {stageLessons.length} of {stageMeta.totalSkills} skills have lessons
                  </span>
                </div>

                <CardTitle
                  className={
                    isUnlocked
                      ? "font-[family-name:var(--font-display)] text-[1.75rem] font-normal text-text"
                      : "text-muted"
                  }
                >
                  {stageMeta.title}
                </CardTitle>
                <CardDescription className="text-base text-muted">
                  {isUnlocked
                    ? stageMeta.subtitle
                    : "Fog of war — complete earlier stages to reveal these traps."}
                </CardDescription>
              </CardHeader>

              <CardContent className="gap-4">
                <div
                  className="h-1.5 w-full overflow-hidden rounded-pill bg-border"
                  role="progressbar"
                  aria-label={`Stage ${stageMeta.stage} progress`}
                  aria-valuemin={0}
                  aria-valuemax={stageMeta.totalSkills}
                  aria-valuenow={stageLessons.length}
                >
                  <div
                    className="h-full rounded-pill transition-all"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: isUnlocked
                        ? "var(--stage-accent)"
                        : "var(--color-border-strong)",
                    }}
                  />
                </div>

                {isUnlocked && stageLessons.length > 0 ? (
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {stageLessons.map((lesson) => {
                      const tried = completedSet.has(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <Link
                            href={`/lesson/${lesson.id}`}
                            className="group flex min-h-12 items-center justify-between gap-3 rounded-card border border-border bg-bg px-4 py-3 text-base text-text transition-colors hover:border-[var(--stage-accent)]/70 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--stage-accent)]"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span className="shrink-0 text-sm font-medium text-[var(--stage-accent)]">
                                {lesson.id}
                              </span>
                              <span className="truncate">{lesson.skill}</span>
                            </span>
                            {tried ? (
                              <span
                                aria-label="Tried"
                                className="flex size-5 shrink-0 items-center justify-center rounded-pill bg-[var(--stage-accent)] text-surface-elevated"
                              >
                                <Check className="size-3" aria-hidden="true" />
                              </span>
                            ) : (
                              <ArrowRight
                                className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
