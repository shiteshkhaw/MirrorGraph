import { describe, expect, it } from "vitest";
import {
  CurriculumSchema,
  getLessonById,
  getLessonsByStage,
  getStageMeta,
  LESSON_ID_REGEX,
  lessons,
  STAGES,
} from "@/lib/curriculum";

describe("curriculum", () => {
  it("passes zod schema validation with unique canonical IDs", () => {
    const parsed = CurriculumSchema.parse(lessons);
    expect(parsed).toHaveLength(2);
    for (const lesson of parsed) {
      expect(lesson.id).toMatch(LESSON_ID_REGEX);
    }
  });

  it("contains s1-01 Cognitive biases and s1-02 Social conditioning with agreed frameworks", () => {
    const first = getLessonById("s1-01");
    expect(first).toBeDefined();
    expect(first?.stage).toBe(1);
    expect(first?.skill).toBe("Cognitive biases");
    expect(first?.framework).toBe(
      "Kahneman and Tversky's heuristics and biases research"
    );

    const second = getLessonById("s1-02");
    expect(second).toBeDefined();
    expect(second?.stage).toBe(1);
    expect(second?.skill).toBe("Social conditioning");
    expect(second?.framework).toBe("to verify");
  });

  it("filters lessons by stage and resolves stage metadata", () => {
    expect(getLessonsByStage(1)).toHaveLength(2);
    expect(getLessonsByStage(2)).toHaveLength(0);
    expect(getLessonById("s9-99")).toBeUndefined();
    expect(STAGES).toHaveLength(6);
    expect(getStageMeta(1)?.accentVar).toBe("var(--color-stage-1)");
  });

  it("rejects mismatched stage prefix or duplicate IDs", () => {
    const badPrefix = [
      {
        id: "s2-01",
        stage: 1,
        skill: "Mismatch",
        trap: "t",
        insight: "i",
        challenge: "c",
        framework: "to verify",
      },
    ];
    expect(CurriculumSchema.safeParse(badPrefix).success).toBe(false);

    const duplicate = [lessons[0], lessons[0]];
    expect(CurriculumSchema.safeParse(duplicate).success).toBe(false);
  });
});
