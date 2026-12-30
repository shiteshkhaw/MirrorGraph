import { describe, expect, it } from "vitest";
import {
  buildCrisisResponse,
  CRISIS_RESOURCES,
  detectCrisisText,
} from "@/lib/crisis";

describe("crisis detection", () => {
  it("detects suicide and self-harm language", () => {
    expect(detectCrisisText("I keep thinking about suicide lately.")).toBe(true);
    expect(detectCrisisText("I feel like I want to kill myself")).toBe(true);
    expect(detectCrisisText("Sometimes I end up hurting myself.")).toBe(true);
    expect(detectCrisisText("I started cutting myself again")).toBe(true);
    expect(detectCrisisText("Normal day", "I want to end my life.")).toBe(true);
  });

  it("detects abuse and immediate safety risk", () => {
    expect(detectCrisisText("My partner is hitting me when angry.")).toBe(true);
    expect(detectCrisisText("I am dealing with domestic violence at home")).toBe(
      true
    );
    expect(detectCrisisText("I'm being abused and afraid for my safety")).toBe(
      true
    );
  });

  it("does not flag everyday reflection phrases", () => {
    expect(detectCrisisText("I stumbled over one slide during standup.")).toBe(
      false
    );
    expect(detectCrisisText("I killed my presentation today!")).toBe(false);
    expect(detectCrisisText("I cut myself off while explaining the idea.")).toBe(
      false
    );
    expect(detectCrisisText("I hurt my pride when they disagreed.")).toBe(false);
    expect(detectCrisisText(undefined, null, "")).toBe(false);
  });

  it("returns structured crisis resources payload", () => {
    const payload = buildCrisisResponse();
    expect(payload.crisis).toBe(true);
    expect(payload.message.length).toBeGreaterThan(20);
    expect(payload.resources).toEqual(CRISIS_RESOURCES);
    expect(payload.resources.length).toBeGreaterThanOrEqual(3);
  });
});
