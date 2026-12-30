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
    expect(parsed).toHaveLength(24);
    for (const lesson of parsed) {
      expect(lesson.id).toMatch(LESSON_ID_REGEX);
    }
  });

  it("contains all 12 Stage 1 Human Nature skills verbatim with agreed frameworks", () => {
    const expectedSkills = [
      "Cognitive biases",
      "Social conditioning",
      "Reward systems",
      "Human motivation",
      "Social comparison",
      "Group behavior",
      "Loss aversion",
      "Reciprocity",
      "Attachment",
      "Status seeking",
      "Fear of rejection",
      "Self-interest",
    ];
    expect(getLessonsByStage(1).map((lesson) => lesson.skill)).toEqual(
      expectedSkills
    );

    const first = getLessonById("s1-01");
    expect(first?.framework).toBe(
      "Kahneman and Tversky's heuristics and biases research"
    );

    const second = getLessonById("s1-02");
    expect(second?.framework).toBe("to verify");
  });

  it("contains all 12 Stage 2 Destructive Habits skills verbatim", () => {
    const expectedSkills = [
      "Habit loops",
      "Negative reinforcement",
      "Present bias",
      "Environmental cues",
      "Cravings",
      "Avoidance",
      "Perfectionism",
      "Instant gratification",
      "Emotional eating",
      "All-or-nothing thinking",
      "Behavioral triggers",
      "Relapse prevention",
    ];
    expect(getLessonsByStage(2).map((lesson) => lesson.skill)).toEqual(
      expectedSkills
    );
  });

  it("filters lessons by stage and resolves stage metadata", () => {
    expect(getLessonsByStage(1)).toHaveLength(12);
    expect(getLessonsByStage(2)).toHaveLength(12);
    expect(getLessonsByStage(3)).toHaveLength(0);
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
