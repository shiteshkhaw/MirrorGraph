import { NextResponse } from "next/server";
import { CirclePostCreateSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Sign in required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data, error } = await supabase
      .from("circle_posts")
      .select("id, user_id, lesson_id, takeaway, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: "Could not load circle takeaways right now." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { posts: data ?? [], currentUserId: user.id },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load circle takeaways right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = CirclePostCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your takeaway." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Sign in required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data, error } = await supabase
      .from("circle_posts")
      .insert({
        user_id: user.id,
        lesson_id: parsed.data.lessonId,
        takeaway: parsed.data.takeaway,
      })
      .select("id, user_id, lesson_id, takeaway, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not share takeaway right now." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { post: data },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not share takeaway right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
