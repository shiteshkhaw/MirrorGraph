import { z } from "zod";
import { LessonIdSchema } from "@/lib/schemas";

// Strict output schema required by AGENTS.md Section 5
export const CoachResponseSchema = z.object({
  blindSpot: z.string().trim().min(1).max(600),
  reframes: z.tuple([
    z.string().trim().min(1).max(400),
    z.string().trim().min(1).max(400),
    z.string().trim().min(1).max(400),
  ]),
  nextRep: z.string().trim().min(1).max(400),
});

export type CoachResponse = z.infer<typeof CoachResponseSchema>;

export const CoachRequestSchema = z.object({
  lessonId: LessonIdSchema,
  situation: z
    .string()
    .trim()
    .min(5, "Describe the situation in a few words.")
    .max(500, "Keep the situation under 500 characters."),
  defaultReaction: z
    .string()
    .trim()
    .max(500, "Keep the reaction under 500 characters.")
    .optional()
    .default(""),
});

export function parseCoachModelOutput(rawContent: string): CoachResponse | null {
  const trimmed = rawContent.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(unfenced);
  } catch {
    return null;
  }

  const validated = CoachResponseSchema.safeParse(parsedJson);
  return validated.success ? validated.data : null;
}
