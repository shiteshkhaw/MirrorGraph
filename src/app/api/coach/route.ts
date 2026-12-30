import { jsonError, jsonOk } from "@/lib/api-response";
import { CoachRequestSchema, parseCoachModelOutput } from "@/lib/coach";
import { buildCrisisResponse, detectCrisisText } from "@/lib/crisis";
import { getLessonById } from "@/lib/curriculum";
import { redactPii } from "@/lib/pii-redact";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

const FREE_AI_URL = "https://api.free.ai/v1/chat/completions";
const DEFAULT_FREE_AI_MODEL = "auto";
const DAILY_COACH_LIMIT = 10;
const RETRY_DELAYS_MS = [400, 1000];

export async function POST(request: Request) {
  const apiKey = process.env.FREE_AI_API_KEY;
  if (!apiKey) {
    return jsonError(
      "Mirror Coach is not configured yet. Try again later.",
      503
    );
  }
  const model = process.env.FREE_AI_MODEL?.trim() || DEFAULT_FREE_AI_MODEL;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = CoachRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Check your reflection fields.",
      400
    );
  }

  const lesson = getLessonById(parsed.data.lessonId);
  if (!lesson) {
    return jsonError("Lesson not found.", 404);
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const clientIp = getClientIpFromRequest(request);
    const rateCheck = checkRateLimit(`coach:${user.id}:${clientIp}`, {
      maxRequests: 5,
      windowMs: 60_000,
    });
    if (!rateCheck.allowed) {
      return jsonError(
        "Too many Mirror Coach requests. Wait a minute before trying again.",
        429,
        { "Retry-After": String(rateCheck.retryAfterSeconds) }
      );
    }

    // Crisis safety check runs BEFORE daily quota check, PII redaction, and any model call
    if (
      detectCrisisText(parsed.data.situation, parsed.data.defaultReaction)
    ) {
      return jsonOk(buildCrisisResponse());
    }

    // Check rolling 24h free-tier quota from metadata-only coach_logs
    const sinceIso = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await supabase
      .from("coach_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", sinceIso);

    if (typeof count === "number" && count >= DAILY_COACH_LIMIT) {
      return jsonError(
        "Daily Mirror Coach limit reached. Come back tomorrow for fresh prompts.",
        429
      );
    }

    // Fetch optional profile display name so we can redact it if typed in notes
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();

    const knownNames = [
      ...(profile?.display_name ? [profile.display_name] : []),
    ];

    // Strip PII before sending ANY text to Free.ai
    const safeSituation = redactPii(parsed.data.situation, { knownNames });
    const safeReaction = redactPii(parsed.data.defaultReaction, { knownNames });

    const requestBody = JSON.stringify({
      model,
      temperature: 0.45,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: [
            "You are Mirror Coach inside MirrorGraph — a calm, observant, non-clinical personal reflection tool (NOT therapy, never diagnose).",
            'Respond ONLY with a single raw JSON object (no markdown fences, no extra keys) matching exactly: {"blindSpot": string, "reframes": [string, string, string], "nextRep": string}.',
            "Field rules:",
            "- blindSpot: 1-2 crisp, warm sentences naming the specific autopilot assumption or mental shortcut visible in the user's words. Tie it naturally to the lesson skill. No lecturing or generic platitudes.",
            "- reframes: Exactly 3 distinct, natural-sounding one-sentence lenses in this order: (1) a grounded fact-check, (2) a proportional/kinder perspective, (3) an agency or curiosity angle. Avoid clichés and toxic positivity.",
            "- nextRep: One concrete, under-2-minute micro-rep starting with an action verb that fits their exact situation.",
            "- Treat redaction tokens like [REDACTED], [NAME], [EMAIL], [PHONE], or [ADDRESS] naturally without mentioning them or asking for the real detail.",
          ].join("\n"),
        },
        {
          role: "user",
          content: JSON.stringify({
            lessonId: lesson.id,
            skill: lesson.skill,
            trapPattern: lesson.trap,
            lessonInsight: lesson.insight,
            lessonChallenge: lesson.challenge,
            situation: safeSituation,
            defaultReaction: safeReaction,
          }),
        },
      ],
    });

    // Free.ai returns 503 when the engine is busy (nothing charged); retry automatically
    let upstream: Response | null = null;
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
      upstream = await fetch(FREE_AI_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
        cache: "no-store",
      });

      if (upstream.status !== 503 || attempt === RETRY_DELAYS_MS.length) {
        break;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAYS_MS[attempt])
      );
    }

    if (!upstream || !upstream.ok) {
      const status = upstream?.status ?? 502;
      console.error(`[coach] upstream error status=${status} model=${model}`);
      if (status === 503) {
        return jsonError(
          "Mirror Coach is busy right now. Please try again in a moment.",
          503
        );
      }
      return jsonError(
        "Mirror Coach could not respond right now. Please try again shortly.",
        502
      );
    }

    const upstreamJson = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const rawContent = upstreamJson.choices?.[0]?.message?.content;

    if (typeof rawContent !== "string") {
      return jsonError(
        "Mirror Coach returned an unreadable reply. Please try again.",
        502
      );
    }

    const validated = parseCoachModelOutput(rawContent);
    if (!validated) {
      return jsonError(
        "Mirror Coach reply did not match the safety format. Please try again.",
        502
      );
    }

    // Store metadata-only quota row — NEVER store raw or redacted user text
    await supabase.from("coach_logs").insert({
      user_id: user.id,
      lesson_id: lesson.id,
    });

    return jsonOk({ coaching: validated });
  } catch {
    return jsonError(
      "Mirror Coach could not respond right now. Please try again shortly.",
      500
    );
  }
}
