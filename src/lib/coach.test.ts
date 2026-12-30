import { describe, expect, it } from "vitest";
import { CoachRequestSchema, parseCoachModelOutput } from "@/lib/coach";

describe("coach schemas", () => {
  it("accepts valid Coach JSON and fenced JSON matching AGENTS.md contract", () => {
    const payload = JSON.stringify({
      blindSpot: "You may be treating one awkward moment as permanent proof.",
      reframes: [
        "One slip does not erase months of reliable work.",
        "People usually notice their own stress more than your mistake.",
        "Feedback is a data point, not a verdict.",
      ],
      nextRep: "Write one neutral fact that balances the harsh thought.",
    });

    const parsed = parseCoachModelOutput(`\`\`\`json\n${payload}\n\`\`\``);
    expect(parsed).not.toBeNull();
    expect(parsed?.reframes).toHaveLength(3);
  });

  it("rejects malformed JSON or wrong tuple length", () => {
    expect(parseCoachModelOutput("not json")).toBeNull();
    expect(
      parseCoachModelOutput(
        JSON.stringify({
          blindSpot: "Oops",
          reframes: ["only one", "only two"],
          nextRep: "Try again",
        })
      )
    ).toBeNull();
  });

  it("validates CoachRequestSchema lesson IDs and situation length", () => {
    expect(
      CoachRequestSchema.safeParse({
        lessonId: "s1-01",
        situation: "Felt embarrassed after interrupting a teammate.",
      }).success
    ).toBe(true);

    expect(
      CoachRequestSchema.safeParse({
        lessonId: "s9-99",
        situation: "Valid situation text",
      }).success
    ).toBe(false);

    expect(
      CoachRequestSchema.safeParse({
        lessonId: "s1-01",
        situation: "Hi",
      }).success
    ).toBe(false);
  });
});
