import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const DeleteAccountSchema = z.object({
  confirmation: z.literal("DELETE"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Type DELETE to confirm account deletion." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = DeleteAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Type DELETE to confirm account deletion." },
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

    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return NextResponse.json(
        {
          error:
            "Account deletion is not configured by your administrator yet.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);

    if (deleteError) {
      return NextResponse.json(
        { error: "Could not delete account right now." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    await supabase.auth.signOut();

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not delete account right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
