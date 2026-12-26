import { z } from "zod";
import rawCurriculum from "@/data/curriculum.json";

export const LESSON_ID_REGEX = /^s([1-6])-(0[1-9]|1[0-2])$/;
export const TOTAL_SKILLS_PER_STAGE = 12;

export const LessonSchema = z
  .object({
    id: z.string().regex(LESSON_ID_REGEX, "Lesson id must use format s1-01"),
    stage: z.number().int().min(1).max(6),
    skill: z.string().min(1),
    trap: z.string().min(1),
    insight: z.string().min(1),
    challenge: z.string().min(1),
    framework: z.string().min(1),
  })
  .refine(
    (lesson) => Number(lesson.id.slice(1, 2)) === lesson.stage,
    "Lesson id stage prefix must match the stage field"
  );

export const CurriculumSchema = z
  .array(LessonSchema)
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((item, index) => {
      if (seen.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate lesson id: ${item.id}`,
        });
      }
      seen.add(item.id);
    });
  });

export type Lesson = z.infer<typeof LessonSchema>;

export interface StageMeta {
  stage: number;
  title: string;
  subtitle: string;
  accentVar: string;
  totalSkills: number;
}

export const STAGES: readonly StageMeta[] = [
  {
    stage: 1,
    title: "Human Nature",
    subtitle: "Wait, Why Did I Do That?",
    accentVar: "var(--color-stage-1)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
  {
    stage: 2,
    title: "Destructive Habits",
    subtitle: "Oh, I'm Running on Autopilot",
    accentVar: "var(--color-stage-2)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
  {
    stage: 3,
    title: "Emotions",
    subtitle: "Catching the Glitch in Real Time",
    accentVar: "var(--color-stage-3)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
  {
    stage: 4,
    title: "Yourself",
    subtitle: "Who Is Driving the Car?",
    accentVar: "var(--color-stage-4)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
  {
    stage: 5,
    title: "Identity",
    subtitle: "Rewriting the Script",
    accentVar: "var(--color-stage-5)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
  {
    stage: 6,
    title: "Other People",
    subtitle: "The Multiplayer Level",
    accentVar: "var(--color-stage-6)",
    totalSkills: TOTAL_SKILLS_PER_STAGE,
  },
] as const;

export const lessons: readonly Lesson[] = CurriculumSchema.parse(rawCurriculum);

export function getLessonsByStage(stage: number): Lesson[] {
  return lessons.filter((lesson) => lesson.stage === stage);
}

export function getLessonById(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

export function getStageMeta(stage: number): StageMeta | undefined {
  return STAGES.find((entry) => entry.stage === stage);
}
