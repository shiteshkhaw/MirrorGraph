import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MirrorCoachDrawer } from "@/components/mirror-coach-drawer";

describe("MirrorCoachDrawer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("never calls /api/coach on open, only on explicit submit, and renders validated output", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          coaching: {
            blindSpot: "Treating one slip as a total verdict.",
            reframes: [
              "One awkward line does not erase months of work.",
              "Most people focus on their own stress first.",
              "Feedback is information, not identity.",
            ],
            nextRep: "Write one neutral fact next to the harsh thought.",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    const user = userEvent.setup();

    render(
      <MirrorCoachDrawer
        open
        onClose={() => {}}
        lessonId="s1-01"
        lessonSkill="Cognitive biases"
      />
    );

    // User-initiated AI rule: zero fetch on mount/open
    expect(fetchSpy).not.toHaveBeenCalled();

    await user.type(
      screen.getByLabelText("What happened?"),
      "I stumbled over one slide during the standup."
    );
    await user.click(screen.getByRole("button", { name: "Ask Mirror Coach" }));

    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(
      await screen.findByText("Treating one slip as a total verdict.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("One awkward line does not erase months of work.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Write one neutral fact next to the harsh thought.")
    ).toBeInTheDocument();
  });

  it("shows a sign-in link when /api/coach returns 401", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Sign in required." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );
    const user = userEvent.setup();

    render(
      <MirrorCoachDrawer
        open
        onClose={() => {}}
        lessonId="s1-01"
        lessonSkill="Cognitive biases"
      />
    );

    await user.type(
      screen.getByLabelText("What happened?"),
      "I overthought a short message from a friend."
    );
    await user.click(screen.getByRole("button", { name: "Ask Mirror Coach" }));

    const signInLink = await screen.findByRole("link", { name: "Sign in" });
    expect(signInLink).toHaveAttribute("href", "/login?next=/lesson/s1-01");
  });

  it("renders model reply text literally as plain text (no HTML injection)", async () => {
    const htmlPayload = "<b>Not bold</b> <script>alert(1)</script>";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          coaching: {
            blindSpot: htmlPayload,
            reframes: ["Reframe one", "Reframe two", "Reframe three"],
            nextRep: "Pause once.",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    const user = userEvent.setup();

    render(
      <MirrorCoachDrawer
        open
        onClose={() => {}}
        lessonId="s1-01"
        lessonSkill="Cognitive biases"
      />
    );

    await user.type(
      screen.getByLabelText("What happened?"),
      "I misread a brief comment in chat."
    );
    await user.click(screen.getByRole("button", { name: "Ask Mirror Coach" }));

    expect(await screen.findByText(htmlPayload)).toBeInTheDocument();
  });

  it("renders crisis support resources as plain text when crisis payload is returned", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          crisis: true,
          message: "Mirror Coach paused without sending this to an AI model.",
          resources: [
            {
              region: "India",
              name: "Tele-MANAS",
              contact: "14416 or 1800-891-4416",
              note: "Free, 24/7",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    const user = userEvent.setup();

    render(
      <MirrorCoachDrawer
        open
        onClose={() => {}}
        lessonId="s1-01"
        lessonSkill="Cognitive biases"
      />
    );

    await user.type(
      screen.getByLabelText("What happened?"),
      "I have been feeling unsafe at home."
    );
    await user.click(screen.getByRole("button", { name: "Ask Mirror Coach" }));

    expect(
      await screen.findByText(
        "Mirror Coach paused without sending this to an AI model."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("14416 or 1800-891-4416")).toBeInTheDocument();
  });
});
