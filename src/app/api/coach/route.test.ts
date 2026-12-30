import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { __resetRateLimitBucketsForTests } from "@/lib/rate-limit";

const mockGetUser = vi.fn();
const mockInsert = vi.fn();
const mockSelectCount = vi.fn();
const mockProfileMaybeSingle = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: (table: string) => {
      if (table === "coach_logs") {
        return {
          select: () => ({
            eq: () => ({
              gte: mockSelectCount,
            }),
          }),
          insert: mockInsert,
        };
      }
      if (table === "profiles") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: mockProfileMaybeSingle,
            }),
          }),
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  }),
}));

import { POST } from "@/app/api/coach/route";

function makeRequest(body: Record<string, unknown>, ip = "203.0.113.10") {
  return new Request("http://localhost:3000/api/coach", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/coach", () => {
  const originalApiKey = process.env.FREE_AI_API_KEY;
  const originalModel = process.env.FREE_AI_MODEL;

  beforeEach(() => {
    __resetRateLimitBucketsForTests();
    process.env.FREE_AI_API_KEY = "test-free-ai-key-placeholder";
    delete process.env.FREE_AI_MODEL;

    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    mockSelectCount.mockResolvedValue({ count: 0 });
    mockProfileMaybeSingle.mockResolvedValue({ data: { display_name: "Alex" } });
    mockInsert.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    if (originalApiKey === undefined) {
      delete process.env.FREE_AI_API_KEY;
    } else {
      process.env.FREE_AI_API_KEY = originalApiKey;
    }
    if (originalModel === undefined) {
      delete process.env.FREE_AI_MODEL;
    } else {
      process.env.FREE_AI_MODEL = originalModel;
    }
  });

  it("returns 503 when FREE_AI_API_KEY is missing", async () => {
    delete process.env.FREE_AI_API_KEY;
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I hesitated to speak up during standup.",
      })
    );

    expect(response.status).toBe(503);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 401 for anonymous users", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I hesitated to speak up during standup.",
      })
    );

    expect(response.status).toBe(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 429 when per-minute rate limit is exceeded", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      blindSpot: "Over-indexing on one awkward pause.",
                      reframes: ["A", "B", "C"],
                      nextRep: "Pause once before replying.",
                    }),
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
      );

    const payload = {
      lessonId: "s1-01",
      situation: "I hesitated to speak up during standup.",
    };

    for (let i = 0; i < 5; i += 1) {
      const okRes = await POST(makeRequest(payload, "198.51.100.1"));
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await POST(makeRequest(payload, "198.51.100.1"));
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledTimes(5);
  });

  it("returns 429 when daily cap is reached", async () => {
    mockSelectCount.mockResolvedValue({ count: 10 });
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I replayed a meeting remark all evening.",
      })
    );

    expect(response.status).toBe(429);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 200 with crisis resources and skips the model on crisis text", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I have been thinking about suicide tonight.",
        defaultReaction: "I feel stuck and unsafe.",
      })
    );

    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      crisis?: boolean;
      message?: string;
      resources?: Array<{ name: string; contact: string }>;
    };
    expect(data.crisis).toBe(true);
    expect(typeof data.message).toBe("string");
    expect(Array.isArray(data.resources)).toBe(true);
    expect(data.resources?.length).toBeGreaterThanOrEqual(3);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("logs only status and model on upstream error and never logs the API key", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { message: `Invalid key ${process.env.FREE_AI_API_KEY}` },
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      )
    );

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I hesitated before answering a question.",
      })
    );

    expect(response.status).toBe(502);
    const data = (await response.json()) as { error?: string };
    expect(data.error).toBe(
      "Mirror Coach could not respond right now. Please try again shortly."
    );
    expect(errorSpy).toHaveBeenCalledOnce();
    const logged = errorSpy.mock.calls[0]?.join(" ") ?? "";
    expect(logged).toBe("[coach] upstream error status=404 model=auto");
    expect(logged).not.toContain(process.env.FREE_AI_API_KEY ?? "");
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("retries automatically on 503 busy responses and succeeds", async () => {
    vi.useFakeTimers();
    const coaching = {
      blindSpot: "Reading a brief delay as criticism.",
      reframes: ["A", "B", "C"],
      nextRep: "Check facts before reacting.",
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Busy", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: JSON.stringify(coaching) } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    const promise = POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I felt tense after a slow reply.",
      })
    );

    await vi.runAllTimersAsync();
    const response = await promise;

    expect(response.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const data = (await response.json()) as { coaching?: typeof coaching };
    expect(data.coaching).toEqual(coaching);
  });

  it("returns 503 when upstream stays busy across retries", async () => {
    vi.useFakeTimers();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => new Response("Busy", { status: 503 }));

    const promise = POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I felt tense after a slow reply.",
      })
    );

    await vi.runAllTimersAsync();
    const response = await promise;

    expect(response.status).toBe(503);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(errorSpy).toHaveBeenCalledWith(
      "[coach] upstream error status=503 model=auto"
    );
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("uses FREE_AI_MODEL override when configured", async () => {
    process.env.FREE_AI_MODEL = "auto-reasoning";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  blindSpot: "Overgeneralizing.",
                  reframes: ["A", "B", "C"],
                  nextRep: "Write one neutral fact.",
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I assumed the worst after one comment.",
      })
    );

    expect(response.status).toBe(200);
    const [, init] = fetchSpy.mock.calls[0] ?? [];
    const sentBody = JSON.parse(String(init?.body)) as { model?: string };
    expect(sentBody.model).toBe("auto-reasoning");
  });

  it("returns 502 when model output is malformed", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "not valid json {{" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I worried my email sounded blunt.",
      })
    );

    expect(response.status).toBe(502);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("returns 200 with the three validated fields for valid model output", async () => {
    const coaching = {
      blindSpot: "Assuming silence meant disapproval.",
      reframes: [
        "Silence can simply mean someone is reading.",
        "One unanswered ping is not a verdict.",
        "Asking directly beats guessing.",
      ],
      nextRep: "Send one calm clarifying question tomorrow.",
    };

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(coaching) } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const response = await POST(
      makeRequest({
        lessonId: "s1-01",
        situation: "I assumed Alex was annoyed when my ping went unanswered.",
        defaultReaction: "Checked my phone five times.",
      })
    );

    expect(response.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledOnce();
    const [calledUrl] = fetchSpy.mock.calls[0] ?? [];
    expect(calledUrl).toBe("https://api.free.ai/v1/chat/completions");

    const data = (await response.json()) as {
      coaching?: typeof coaching;
    };
    expect(data.coaching).toEqual(coaching);
    expect(mockInsert).toHaveBeenCalledWith({
      user_id: "user-123",
      lesson_id: "s1-01",
    });
  });
});
