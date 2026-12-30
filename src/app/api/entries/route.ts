import { jsonError, jsonOk, parsePagination } from "@/lib/api-response";
import { EntryCreateSchema, LessonIdSchema } from "@/lib/schemas";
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
    const rawSkillId = searchParams.get("skillId");
    const { limit, offset } = parsePagination(searchParams, 30);

    let query = supabase
      .from("entries")
      .select(
        "id, user_id, skill_id, situation, default_reaction, upgrade_move, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit);

    if (rawSkillId) {
      const parsedSkill = LessonIdSchema.safeParse(rawSkillId);
      if (!parsedSkill.success) {
        return jsonError("Invalid skill filter.", 400);
      }
      query = query.eq("skill_id", parsedSkill.data);
    }

    const { data, error } = await query;

    if (error) {
      return jsonError("Could not load entries right now.", 500);
    }

    const rows = data ?? [];
    const hasMore = rows.length > limit;
    const entries = hasMore ? rows.slice(0, limit) : rows;

    return jsonOk({ entries, hasMore, nextOffset: hasMore ? offset + limit : null });
  } catch {
    return jsonError("Could not load entries right now.", 500);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = EntryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Check your entry fields.",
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
      .from("entries")
      .insert({
        user_id: user.id,
        skill_id: parsed.data.skillId,
        situation: parsed.data.situation,
        default_reaction: parsed.data.defaultReaction,
        upgrade_move: parsed.data.upgradeMove,
      })
      .select(
        "id, user_id, skill_id, situation, default_reaction, upgrade_move, created_at, updated_at"
      )
      .single();

    if (error) {
      return jsonError("Could not save entry right now.", 500);
    }

    return jsonOk({ entry: data }, 201);
  } catch {
    return jsonError("Could not save entry right now.", 500);
  }
}
