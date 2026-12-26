"use client";

import * as React from "react";
import { Check, MessageSquareText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Lesson, StageMeta } from "@/lib/curriculum";

export interface TrapCardProps {
  lesson: Lesson;
  stageMeta: StageMeta;
}

type Step = 1 | 2 | 3;

export function TrapCard({ lesson, stageMeta }: TrapCardProps) {
  const [step, setStep] = React.useState<Step>(1);
  const [committed, setCommitted] = React.useState(false);

  return (
    <Card
      className="gap-6 p-6"
      style={
        {
          "--stage-accent": stageMeta.accentVar,
        } as React.CSSProperties
      }
      data-stage={stageMeta.stage}
      data-lesson-id={lesson.id}
    >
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

        <h1 className="text-text">{lesson.skill}</h1>

        <div
          className="flex items-center gap-2 pt-1"
          aria-label={`Lesson progress: step ${step} of 3`}
        >
          {[1, 2, 3].map((index) => {
            const active = index <= step;
            return (
              <span
                key={index}
                className="h-1 flex-1 rounded-pill transition-colors"
                style={{
                  backgroundColor: active
                    ? "var(--stage-accent)"
                    : "var(--color-border)",
                }}
              />
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="gap-6">
        <section aria-labelledby={`${lesson.id}-trap`} className="flex flex-col gap-2">
          <h2 id={`${lesson.id}-trap`} className="text-text">
            1. The Trap
          </h2>
          <p className="text-base leading-relaxed text-text">{lesson.trap}</p>
        </section>

        {step >= 2 ? (
          <section
            aria-labelledby={`${lesson.id}-insight`}
            className="flex flex-col gap-2 border-t border-border pt-6"
          >
            <h2 id={`${lesson.id}-insight`} className="text-text">
              2. The Insight
            </h2>
            <p className="text-base leading-relaxed text-text">
              {lesson.insight}
            </p>
            <p className="text-sm text-muted">Framework: {lesson.framework}</p>
          </section>
        ) : (
          <div className="border-t border-border pt-6">
            <Button
              type="button"
              onClick={() => setStep(2)}
              className="bg-[var(--stage-accent)] text-bg hover:opacity-90"
            >
              Why does this happen?
            </Button>
          </div>
        )}

        {step >= 3 ? (
          <section
            aria-labelledby={`${lesson.id}-challenge`}
            className="flex flex-col gap-3 rounded-card border border-[var(--stage-accent)] bg-bg p-4"
          >
            <h2 id={`${lesson.id}-challenge`} className="text-text">
              3. Under-2-Minute Challenge
            </h2>
            <p className="text-base leading-relaxed text-text">
              {lesson.challenge}
            </p>
            <div className="pt-2">
              {committed ? (
                <p
                  role="status"
                  className="inline-flex items-center gap-2 rounded-pill border border-[var(--stage-accent)] px-4 py-2 text-sm font-medium text-[var(--stage-accent)]"
                >
                  <Check className="size-4" aria-hidden="true" />
                  Rep noted for today
                </p>
              ) : (
                <Button
                  type="button"
                  onClick={() => setCommitted(true)}
                  className="bg-[var(--stage-accent)] text-bg hover:opacity-90"
                >
                  I&apos;ll try this rep
                </Button>
              )}
            </div>
          </section>
        ) : step === 2 ? (
          <div className="border-t border-border pt-6">
            <Button
              type="button"
              onClick={() => setStep(3)}
              className="bg-[var(--stage-accent)] text-bg hover:opacity-90"
            >
              See today&apos;s micro-rep
            </Button>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="flex-wrap justify-between gap-3 pt-4">
        <p className="text-sm text-muted">
          Self-reflection skill practice, not clinical therapy.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          aria-disabled="true"
        >
          <MessageSquareText className="size-4" aria-hidden="true" />
          Mirror Coach (coming soon)
        </Button>
      </CardFooter>
    </Card>
  );
}
