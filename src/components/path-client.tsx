"use client";

import * as React from "react";
import { StageMap } from "@/components/stage-map";
import type { Lesson, StageMeta } from "@/lib/curriculum";

export interface PathClientProps {
  stages: readonly StageMeta[];
  lessons: readonly Lesson[];
  unlockedStage?: number;
}

export function PathClient({
  stages,
  lessons,
  unlockedStage = 2,
}: PathClientProps) {
  const [completedIds, setCompletedIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    async function loadCompleted() {
      try {
        const res = await fetch("/api/drills?limit=50", { cache: "no-store" });
        if (!res.ok) {
          return;
        }
        const data = (await res.json()) as {
          drills?: Array<{ lesson_id: string }>;
        };
        if (!cancelled && Array.isArray(data.drills)) {
          const unique = Array.from(
            new Set(data.drills.map((row) => row.lesson_id))
          );
          setCompletedIds(unique);
        }
      } catch {
        // Signed-out or offline visitors simply see Path without check dots.
      }
    }
    void loadCompleted();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <StageMap
      stages={stages}
      lessons={lessons}
      unlockedStage={unlockedStage}
      completedLessonIds={completedIds}
    />
  );
}
