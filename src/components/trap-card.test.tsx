import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TrapCard } from "@/components/trap-card";
import { getLessonById, getStageMeta } from "@/lib/curriculum";

describe("TrapCard", () => {
  it("walks through Trap -> Insight -> Challenge and notes the rep", async () => {
    const user = userEvent.setup();
    const lesson = getLessonById("s1-01")!;
    const stageMeta = getStageMeta(1)!;

    render(<TrapCard lesson={lesson} stageMeta={stageMeta} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Cognitive biases" })
    ).toBeInTheDocument();
    expect(screen.getByText(lesson.trap)).toBeInTheDocument();
    expect(screen.queryByText(lesson.insight)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Why does this happen?" })
    );
    expect(screen.getByText(lesson.insight)).toBeInTheDocument();
    expect(screen.getByText(`Framework: ${lesson.framework}`)).toBeInTheDocument();
    expect(screen.queryByText(lesson.challenge)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "See today's micro-rep" })
    );
    expect(screen.getByText(lesson.challenge)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "I'll try this rep" }));
    expect(screen.getByRole("status")).toHaveTextContent("Rep noted for today");

    expect(
      screen.getByRole("button", { name: "Mirror Coach (coming soon)" })
    ).toBeDisabled();
  });
});
