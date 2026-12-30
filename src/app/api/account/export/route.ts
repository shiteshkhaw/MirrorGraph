import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const [
      profileResult,
      entriesResult,
      drillsResult,
      circleMembershipsResult,
      circlePostsResult,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, display_name, daily_focus_stage, created_at, updated_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("entries")
        .select(
          "id, skill_id, situation, default_reaction, upgrade_move, created_at, updated_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("drills")
        .select("id, lesson_id, attempted, was_insightful, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("circle_members")
        .select("group_id, display_name, joined_at")
        .eq("user_id", user.id),
      supabase
        .from("circle_posts")
        .select("id, lesson_id, takeaway, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (
      entriesResult.error ||
      drillsResult.error ||
      circlePostsResult.error
    ) {
      return jsonError("Could not export data right now.", 500);
    }

    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: user.id,
        email: user.email ?? null,
      },
      profile: profileResult.data ?? null,
      entries: entriesResult.data ?? [],
      drills: drillsResult.data ?? [],
      circle_memberships: circleMembershipsResult.data ?? [],
      circle_posts: circlePostsResult.data ?? [],
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="mirrorgraph-export.json"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return jsonError("Could not export data right now.", 500);
  }
}
