import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-response";
import { UuidSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

const LeaveSchema = z.object({
  groupId: UuidSchema,
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = LeaveSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid group ID.", 400);
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const { error } = await supabase
      .from("circle_members")
      .delete()
      .eq("group_id", parsed.data.groupId)
      .eq("user_id", user.id);

    if (error) {
      return jsonError("Could not leave circle group right now.", 500);
    }

    return jsonOk({ ok: true });
  } catch {
    return jsonError("Could not leave circle group right now.", 500);
  }
}
