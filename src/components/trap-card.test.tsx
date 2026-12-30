import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TrapCard } from "@/components/trap-card";
import { getLessonById, getStageMeta } from "@/lib/curriculum";

describe("TrapCard", () => {
  it("walks through two-column step map, scene cards, Caught yourself?, Insight footnote, Mirror check, Commitment, and Completion", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(null, { status: 401 }));
    const user = userEvent.setup();
    const lesson = getLessonById("s1-01")!;
    const stageMeta = getStageMeta(1)!;

    render(
      <TrapCard
        lesson={lesson}
        stageMeta={stageMeta}
        previousLesson={{ id: "s1-01", skill: "Previous test" }}
        nextLesson={{ id: "s1-02", skill: "Social conditioning" }}
      />
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Cognitive biases" })
    ).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Lesson steps" })).toBeInTheDocument();
    expect(screen.getByText("Scene 01")).toBeInTheDocument();
    expect(screen.queryByText("Caught yourself?")).not.toBeInTheDocument();

    // Advance second beat of Trap scene from bottom action bar
    await user.click(screen.getByRole("button", { name: /Next moment/i }));
    expect(screen.getByText("Scene 02")).toBeInTheDocument();
    expect(
      screen.getByText("Have you ever replayed one awkward moment for hours?")
    ).toBeInTheDocument();

    // Answer Caught yourself? -> Insight reveals with diagram + collapsible source footnote
    await user.click(screen.getByRole("radio", { name: "Yes, all the time" }));
    expect(screen.getByText("What your brain is doing")).toBeInTheDocument();
    expect(screen.getByText("What happened")).toBeInTheDocument();
    expect(screen.getByText("What your brain added")).toBeInTheDocument();
    expect(
      screen.queryByText(`Framework: ${lesson.framework}`)
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Source note/i }));
    expect(screen.getByText(`Framework: ${lesson.framework}`)).toBeInTheDocument();

    // Mirror check -> Challenge reveals
    await user.click(screen.getByRole("radio", { name: "This week" }));
    expect(screen.getByText(lesson.challenge)).toBeInTheDocument();

    // Pick commitment -> Completion moment + primary Next button in bottom bar
    await user.click(screen.getByRole("radio", { name: "Not for me" }));
    expect(screen.getByRole("status")).toHaveTextContent(/That's noticing too/i);
    expect(
      screen.getByRole("link", { name: /Next: Social conditioning/i })
    ).toHaveAttribute("href", "/lesson/s1-02");

    // "Not for me" does not write to /api/drills
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });
});
