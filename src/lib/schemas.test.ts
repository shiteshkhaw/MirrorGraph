import { describe, expect, it } from "vitest";
import {
  CirclePostCreateSchema,
  DrillCreateSchema,
  EntryCreateSchema,
  UuidSchema,
} from "@/lib/schemas";

describe("backend schemas", () => {
  it("validates EntryCreateSchema with canonical IDs and 280-char limits", () => {
    const valid = EntryCreateSchema.parse({
      skillId: "s1-01",
      situation: "  Replayed a meeting comment  ",
      defaultReaction: "",
      upgradeMove: "Wrote one counter-fact.",
    });
    expect(valid).toEqual({
      skillId: "s1-01",
      situation: "Replayed a meeting comment",
      defaultReaction: null,
      upgradeMove: "Wrote one counter-fact.",
    });

    expect(EntryCreateSchema.safeParse({ skillId: "bad-id" }).success).toBe(
      false
    );
    expect(
      EntryCreateSchema.safeParse({
        skillId: "s1-01",
        situation: "a".repeat(281),
      }).success
    ).toBe(false);
  });

  it("validates DrillCreateSchema and CirclePostCreateSchema", () => {
    expect(DrillCreateSchema.parse({ lessonId: "s1-05" })).toEqual({
      lessonId: "s1-05",
      attempted: true,
      wasInsightful: null,
    });

    expect(
      CirclePostCreateSchema.parse({
        lessonId: "",
        takeaway: "  Paused before saying yes.  ",
      })
    ).toEqual({
      lessonId: null,
      takeaway: "Paused before saying yes.",
    });

    expect(
      CirclePostCreateSchema.safeParse({
        takeaway: "   ",
      }).success
    ).toBe(false);

    expect(
      CirclePostCreateSchema.safeParse({
        lessonId: "s9-99",
        takeaway: "Hello",
      }).success
    ).toBe(false);
  });

  it("validates UUID strings", () => {
    expect(
      UuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success
    ).toBe(true);
    expect(UuidSchema.safeParse("not-a-uuid").success).toBe(false);
  });
});
