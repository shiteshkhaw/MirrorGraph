import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/app-shell";
import { LAST_LESSON_STORAGE_KEY } from "@/lib/navigation";

let mockedPathname = "/today";

vi.mock("next/navigation", () => ({
  usePathname: () => mockedPathname,
}));

describe("AppShell", () => {
  beforeEach(() => {
    mockedPathname = "/today";
    window.localStorage.clear();
  });

  it("renders the 5 screens in AGENTS.md order on desktop and mobile with 44px+ targets", () => {
    render(
      <AppShell>
        <div>Page body</div>
      </AppShell>
    );

    const desktopNav = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    const mobileNav = screen.getByRole("navigation", {
      name: "Mobile navigation",
    });

    for (const nav of [desktopNav, mobileNav]) {
      const links = within(nav).getAllByRole("link");
      expect(links.map((link) => link.textContent)).toEqual([
        "Today",
        "Path",
        "Lesson",
        "Log",
        "Circle",
      ]);
      expect(links[0]).toHaveAttribute("href", "/today");
      expect(
        within(nav).queryByRole("link", { name: /Mirror Coach/i })
      ).not.toBeInTheDocument();
    }

    for (const link of within(desktopNav).getAllByRole("link")) {
      expect(link).toHaveClass("min-h-11");
    }

    for (const link of within(mobileNav).getAllByRole("link")) {
      expect(link).toHaveClass("min-h-14", "whitespace-nowrap");
    }

    expect(screen.getByText("Page body")).toBeInTheDocument();
  });

  it("defaults the Lesson tab to s1-01 when storage is empty or invalid", () => {
    const { rerender } = render(
      <AppShell>
        <div>Body</div>
      </AppShell>
    );

    const desktopNav = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    expect(within(desktopNav).getByRole("link", { name: "Lesson" })).toHaveAttribute(
      "href",
      "/lesson/s1-01"
    );

    window.localStorage.setItem(LAST_LESSON_STORAGE_KEY, "s9-99");
    rerender(
      <AppShell>
        <div>Body</div>
      </AppShell>
    );
    expect(within(desktopNav).getByRole("link", { name: "Lesson" })).toHaveAttribute(
      "href",
      "/lesson/s1-01"
    );
  });

  it("remembers the last-viewed valid lesson and marks active routes", () => {
    mockedPathname = "/lesson/s1-05";
    const { rerender } = render(
      <AppShell>
        <div>Lesson</div>
      </AppShell>
    );

    const desktopNav = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    const lessonLink = within(desktopNav).getByRole("link", { name: "Lesson" });
    expect(lessonLink).toHaveAttribute("aria-current", "page");
    expect(lessonLink).toHaveAttribute("href", "/lesson/s1-05");
    expect(window.localStorage.getItem(LAST_LESSON_STORAGE_KEY)).toBe("s1-05");

    mockedPathname = "/log";
    rerender(
      <AppShell>
        <div>Log</div>
      </AppShell>
    );
    expect(within(desktopNav).getByRole("link", { name: "Log" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(desktopNav).getByRole("link", { name: "Lesson" })).toHaveAttribute(
      "href",
      "/lesson/s1-05"
    );
  });
});
