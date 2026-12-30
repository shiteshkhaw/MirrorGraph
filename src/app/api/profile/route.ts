import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";

const ProfileUpdateSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .max(40, "Display name must be 40 characters or fewer.")
      .optional()
      .transform((val) => (val !== undefined ? (val.length > 0 ? val : null) : undefined)),
    dailyFocusStage: z.number().int().min(1).max(6).optional(),
  })
  .refine(
    (data) =>
      data.displayName !== undefined || data.dailyFocusStage !== undefined,
    "Provide at least one field to update."
  );

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, daily_focus_stage, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      return jsonError("Could not load profile right now.", 500);
    }

    return jsonOk({
      profile: data ?? {
        id: user.id,
        display_name: null,
        daily_focus_stage: 1,
        created_at: user.created_at,
        updated_at: user.created_at,
      },
      email: user.email ?? null,
    });
  } catch {
    return jsonError("Could not load profile right now.", 500);
  }
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Check your profile fields.",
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

    const upsertPayload: {
      id: string;
      display_name?: string | null;
      daily_focus_stage?: number;
    } = { id: user.id };

    if (parsed.data.displayName !== undefined) {
      upsertPayload.display_name = parsed.data.displayName;
    }
    if (parsed.data.dailyFocusStage !== undefined) {
      upsertPayload.daily_focus_stage = parsed.data.dailyFocusStage;
    }

    const { data, error } = await supabase
      .from("profiles")
      .upsert(upsertPayload, { onConflict: "id" })
      .select("id, display_name, daily_focus_stage, created_at, updated_at")
      .single();

    if (error) {
      return jsonError("Could not update profile right now.", 500);
    }

    return jsonOk({ profile: data });
  } catch {
    return jsonError("Could not update profile right now.", 500);
  }
}
