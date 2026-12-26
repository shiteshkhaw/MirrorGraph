import type { Lesson } from "@/lib/curriculum";

const MS_PER_DAY = 86_400_000;

export function getLocalDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  );
}

export function getLessonForDayNumber(
  stageLessons: readonly Lesson[],
  dayNumber: number
): Lesson | undefined {
  if (stageLessons.length === 0) {
    return undefined;
  }
  const index =
    ((dayNumber % stageLessons.length) + stageLessons.length) %
    stageLessons.length;
  return stageLessons[index];
}

export function getDailyStageLesson(
  stageLessons: readonly Lesson[],
  date: Date
): Lesson | undefined {
  return getLessonForDayNumber(stageLessons, getLocalDayNumber(date));
}
