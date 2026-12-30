import { NextResponse } from "next/server";
import { UuidSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const parsedId = UuidSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "Invalid post ID." },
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

    const { error } = await supabase
      .from("circle_posts")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Could not delete takeaway right now." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not delete takeaway right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
