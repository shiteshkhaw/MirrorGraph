import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StageMap } from "@/components/stage-map";
import { lessons, STAGES } from "@/lib/curriculum";

describe("StageMap", () => {
  it("renders all 6 stages with Stage 1 unlocked and Stages 2-6 locked", () => {
    render(<StageMap stages={STAGES} lessons={lessons} unlockedStage={1} />);

    expect(screen.getByText("Human Nature")).toBeInTheDocument();
    expect(screen.getByText("Stage 1 · Unlocked")).toBeInTheDocument();
    expect(screen.getByText("12 of 12 skills have lessons")).toBeInTheDocument();
    expect(screen.queryByText(/practiced/i)).not.toBeInTheDocument();

    const firstLink = screen.getByRole("link", {
      name: /s1-01.*Cognitive biases/i,
    });
    const secondLink = screen.getByRole("link", {
      name: /s1-02.*Social conditioning/i,
    });
    expect(firstLink).toHaveAttribute("href", "/lesson/s1-01");
    expect(secondLink).toHaveAttribute("href", "/lesson/s1-02");

    for (let stage = 2; stage <= 6; stage += 1) {
      expect(screen.getByText(`Stage ${stage} · Locked`)).toBeInTheDocument();
    }

    const lockedCards = screen
      .getByTestId("stage-map")
      .querySelectorAll('[data-locked="true"]');
    expect(lockedCards).toHaveLength(5);
  });
});
