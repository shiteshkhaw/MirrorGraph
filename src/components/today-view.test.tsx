import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TodayView } from "@/components/today-view";
import { getLessonsByStage, getStageMeta } from "@/lib/curriculum";
import { getDailyStageLesson } from "@/lib/today";

const stageOneLessons = getLessonsByStage(1);
const stageOneMeta = getStageMeta(1)!;
const fixedDate = new Date(2027, 0, 1, 9, 0);

describe("TodayView", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fixedDate);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders one Stage 1 micro-rep, link to Path, 44px targets, and no fetch calls", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    const expectedLesson = getDailyStageLesson(stageOneLessons, fixedDate)!;

    render(
      <TodayView stageLessons={stageOneLessons} stageMeta={stageOneMeta} />
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Today" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: expectedLesson.skill })
    ).toBeInTheDocument();
    expect(screen.getByText(expectedLesson.challenge)).toBeInTheDocument();

    const lessonLink = screen.getByRole("link", { name: /Open full lesson/i });
    expect(lessonLink).toHaveAttribute("href", `/lesson/${expectedLesson.id}`);
    expect(lessonLink).toHaveClass("min-h-11");

    const pathLink = screen.getByRole("link", { name: /Explore Path/i });
    expect(pathLink).toHaveAttribute("href", "/path");
    expect(pathLink).toHaveClass("min-h-11");

    const caughtButton = screen.getByRole("button", { name: "Caught Myself" });
    expect(caughtButton).toHaveClass("min-h-11");
    expect(caughtButton).toHaveAttribute("aria-expanded", "false");

    await user.click(caughtButton);
    expect(caughtButton).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("region", { name: "Caught Myself placeholder" })
    ).toHaveTextContent(/Nothing is saved or sent anywhere yet/i);

    const closeButton = screen.getByRole("button", { name: "Close" });
    expect(closeButton).toHaveClass("min-h-11");
    await user.click(closeButton);
    expect(
      screen.queryByRole("region", { name: "Caught Myself placeholder" })
    ).not.toBeInTheDocument();

    expect(document.body.textContent).not.toMatch(/streak|missed|guilt/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
