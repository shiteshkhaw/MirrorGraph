import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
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
}

export function StageMap({
  stages,
  lessons,
  unlockedStage = 1,
}: StageMapProps) {
  return (
    <div className="flex flex-col gap-4" data-testid="stage-map">
      {stages.map((stageMeta) => {
        const isUnlocked = stageMeta.stage <= unlockedStage;
        const stageLessons = lessons.filter(
          (lesson) => lesson.stage === stageMeta.stage
        );
        const progressPercent = Math.round(
          (stageLessons.length / stageMeta.totalSkills) * 100
        );

        return (
          <Card
            key={stageMeta.stage}
            data-stage={stageMeta.stage}
            data-locked={String(!isUnlocked)}
            style={
              isUnlocked
                ? ({
                    "--stage-accent": stageMeta.accentVar,
                  } as React.CSSProperties)
                : undefined
            }
            className={
              isUnlocked
                ? "border-[var(--stage-accent)]/60 bg-surface p-6"
                : "border-border bg-bg p-6 opacity-75"
            }
          >
            <CardHeader className="gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {isUnlocked ? (
                  <Badge
                    variant="outline"
                    className="border-[var(--stage-accent)] text-[var(--stage-accent)]"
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

              <CardTitle className={isUnlocked ? "text-text" : "text-muted"}>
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
                      : "var(--color-border)",
                  }}
                />
              </div>

              {isUnlocked && stageLessons.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {stageLessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/lesson/${lesson.id}`}
                        className="flex items-center justify-between gap-3 rounded-card border border-border bg-bg px-4 py-3 text-base text-text transition-colors hover:border-[var(--stage-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--stage-accent)]"
                      >
                        <span className="flex items-center gap-3">
                          <span className="text-sm font-medium text-[var(--stage-accent)]">
                            {lesson.id}
                          </span>
                          <span>{lesson.skill}</span>
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 text-muted"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
