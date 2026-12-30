import { jsonError, jsonOk, parsePagination } from "@/lib/api-response";
import { DrillCreateSchema, LessonIdSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const { searchParams } = new URL(request.url);
    const rawLessonId = searchParams.get("lessonId");
    const { limit, offset } = parsePagination(searchParams, 30);

    let query = supabase
      .from("drills")
      .select("id, user_id, lesson_id, attempted, was_insightful, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit);

    if (rawLessonId) {
      const parsedLesson = LessonIdSchema.safeParse(rawLessonId);
      if (!parsedLesson.success) {
        return jsonError("Invalid lesson filter.", 400);
      }
      query = query.eq("lesson_id", parsedLesson.data);
    }

    const { data, error } = await query;

    if (error) {
      console.error("[drills] GET error", {
        code: error.code,
        message: error.message,
      });
      return jsonError("Could not load practice reps right now.", 500);
    }

    const rows = data ?? [];
    const hasMore = rows.length > limit;
    const drills = hasMore ? rows.slice(0, limit) : rows;

    return jsonOk({ drills, hasMore, nextOffset: hasMore ? offset + limit : null });
  } catch (err) {
    console.error("[drills] GET unexpected error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return jsonError("Could not load practice reps right now.", 500);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = DrillCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid lesson ID.",
      400
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const { data, error } = await supabase
      .from("drills")
      .insert({
        user_id: user.id,
        lesson_id: parsed.data.lessonId,
        attempted: parsed.data.attempted,
        was_insightful: parsed.data.wasInsightful,
      })
      .select("id, user_id, lesson_id, attempted, was_insightful, created_at")
      .single();

    if (error) {
      console.error("[drills] POST error", {
        code: error.code,
        message: error.message,
      });
      return jsonError("Could not save practice rep right now.", 500);
    }

    return jsonOk({ drill: data }, 201);
  } catch (err) {
    console.error("[drills] POST unexpected error", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return jsonError("Could not save practice rep right now.", 500);
  }
}
