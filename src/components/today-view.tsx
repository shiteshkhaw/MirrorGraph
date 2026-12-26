"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Compass, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import type { Lesson, StageMeta } from "@/lib/curriculum";
import { getLessonForDayNumber, getLocalDayNumber } from "@/lib/today";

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

  const lesson =
    dayNumber === null
      ? undefined
      : getLessonForDayNumber(stageLessons, dayNumber);

  return (
    <main
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-12"
      style={{ "--stage-accent": stageMeta.accentVar } as React.CSSProperties}
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-text">Today</h1>
        <p className="text-base text-muted">
          One small thing to notice today.
        </p>
      </header>

      {lesson ? (
        <Card className="min-h-[268px] gap-6 p-6" data-lesson-id={lesson.id}>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-[var(--stage-accent)] text-[var(--stage-accent)]"
              >
                Stage {stageMeta.stage} · {stageMeta.title}
              </Badge>
              <Badge variant="secondary" className="text-muted">
                {lesson.id}
              </Badge>
            </div>
            <h2 className="text-text">{lesson.skill}</h2>
          </CardHeader>

          <CardContent className="gap-6">
            <p className="text-base leading-relaxed text-text">
              {lesson.challenge}
            </p>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                aria-expanded={placeholderOpen}
                aria-controls="caught-myself-placeholder"
                onClick={() => setPlaceholderOpen((open) => !open)}
                className="min-h-11 bg-[var(--stage-accent)] text-bg hover:opacity-90"
              >
                Caught Myself
              </Button>

              <Button asChild variant="outline" className="min-h-11">
                <Link href={`/lesson/${lesson.id}`}>
                  Open full lesson
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {placeholderOpen ? (
              <div
                id="caught-myself-placeholder"
                role="region"
                aria-label="Caught Myself placeholder"
                className="flex flex-col gap-3 rounded-card border border-border bg-bg p-4"
              >
                <p className="text-base leading-relaxed text-muted">
                  Caught Myself logging opens here once the Log screen and
                  private storage are connected. Nothing is saved or sent
                  anywhere yet.
                </p>
                <div>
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
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <Card
          aria-busy="true"
          aria-label="Loading today's micro-rep"
          className="min-h-[268px] gap-6 p-6"
          data-testid="today-loading-card"
        >
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-[var(--stage-accent)] text-[var(--stage-accent)]"
              >
                Stage {stageMeta.stage} · {stageMeta.title}
              </Badge>
            </div>
            <h2 className="text-muted">Preparing today&apos;s micro-rep</h2>
          </CardHeader>

          <CardContent className="gap-6">
            <CardDescription className="leading-relaxed">
              Selecting one Stage {stageMeta.stage} practice rep for today.
            </CardDescription>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled
                className="min-h-11 bg-[var(--stage-accent)] text-bg opacity-50"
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

      <div>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/path">
            <Compass className="size-4" aria-hidden="true" />
            Explore Path
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </main>
  );
}
