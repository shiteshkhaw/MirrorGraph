import { describe, expect, it } from "vitest";
import { getLessonsByStage } from "@/lib/curriculum";
import { getDailyStageLesson, getLocalDayNumber } from "@/lib/today";

const stageOneLessons = getLessonsByStage(1);

describe("today lesson selection", () => {
  it("returns the same lesson for the same fixed local date", () => {
    const morning = new Date(2027, 0, 1, 7, 15);
    const night = new Date(2027, 0, 1, 23, 55);
    expect(getDailyStageLesson(stageOneLessons, morning)?.id).toBe(
      getDailyStageLesson(stageOneLessons, night)?.id
    );
  });

  it("advances cleanly by one lesson per day across month and year boundaries", () => {
    const dec31 = getLocalDayNumber(new Date(2026, 11, 31));
    const jan1 = getLocalDayNumber(new Date(2027, 0, 1));
    const jan31 = getLocalDayNumber(new Date(2027, 0, 31));
    const feb1 = getLocalDayNumber(new Date(2027, 1, 1));

    expect(jan1 - dec31).toBe(1);
    expect(feb1 - jan31).toBe(1);

    const startId = getDailyStageLesson(
      stageOneLessons,
      new Date(2027, 0, 1)
    )?.id;
    const wrappedId = getDailyStageLesson(
      stageOneLessons,
      new Date(2027, 0, 13)
    )?.id;
    expect(wrappedId).toBe(startId);

    const seen = new Set(
      Array.from({ length: 12 }, (_, offset) =>
        getDailyStageLesson(stageOneLessons, new Date(2027, 0, 1 + offset))?.id
      )
    );
    expect(seen.size).toBe(12);
  });

  it("returns undefined for an empty lesson list", () => {
    expect(getDailyStageLesson([], new Date(2027, 0, 1))).toBeUndefined();
  });
});
