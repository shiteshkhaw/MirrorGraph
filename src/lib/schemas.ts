import { z } from "zod";
import { LESSON_ID_REGEX } from "@/lib/curriculum";

export const LessonIdSchema = z
  .string()
  .trim()
  .regex(LESSON_ID_REGEX, "Invalid skill or lesson ID.");

export const UuidSchema = z.string().uuid("Invalid record ID.");

const optionalNoteField = (label: string) =>
  z
    .string()
    .trim()
    .max(280, `${label} must be 280 characters or fewer.`)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null));

export const EntryCreateSchema = z.object({
  skillId: LessonIdSchema,
  situation: optionalNoteField("Situation"),
  defaultReaction: optionalNoteField("Default reaction"),
  upgradeMove: optionalNoteField("Upgrade move"),
});

export const EntryUpdateSchema = z
  .object({
    situation: optionalNoteField("Situation"),
    defaultReaction: optionalNoteField("Default reaction"),
    upgradeMove: optionalNoteField("Upgrade move"),
  })
  .refine(
    (data) =>
      data.situation !== undefined ||
      data.defaultReaction !== undefined ||
      data.upgradeMove !== undefined,
    "Provide at least one field to update."
  );

export const DrillCreateSchema = z.object({
  lessonId: LessonIdSchema,
  attempted: z.boolean().optional().default(true),
  wasInsightful: z.boolean().nullable().optional().default(null),
});

export const DrillUpdateSchema = z.object({
  wasInsightful: z.boolean().nullable(),
});

export const CirclePostCreateSchema = z.object({
  lessonId: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null))
    .refine(
      (val) => val === null || LESSON_ID_REGEX.test(val),
      "Invalid lesson ID."
    ),
  takeaway: z
    .string()
    .trim()
    .min(1, "Write a short takeaway before sharing.")
    .max(280, "Takeaway must be 280 characters or fewer."),
});

export interface EntryRow {
  id: string;
  user_id: string;
  skill_id: string;
  situation: string | null;
  default_reaction: string | null;
  upgrade_move: string | null;
  created_at: string;
}

export interface DrillRow {
  id: string;
  user_id: string;
  lesson_id: string;
  attempted: boolean;
  was_insightful: boolean | null;
  created_at: string;
}

export interface CirclePostRow {
  id: string;
  user_id: string;
  lesson_id: string | null;
  takeaway: string;
  created_at: string;
}
