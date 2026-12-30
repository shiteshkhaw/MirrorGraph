import { randomInt } from "node:crypto";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-response";
import { createClient } from "@/lib/supabase/server";

const CreateGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a group name.")
    .max(60, "Group name must be 60 characters or fewer."),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonError("Sign in required.", 401);
    }

    const { data: memberships, error: memberError } = await supabase
      .from("circle_members")
      .select("group_id, user_id, display_name, joined_at");

    if (memberError) {
      return jsonError("Could not load circle groups right now.", 500);
    }

    const { data: groups, error: groupError } = await supabase
      .from("circle_groups")
      .select("id, name, invite_code, created_by, created_at")
      .order("created_at", { ascending: false });

    if (groupError) {
      return jsonError("Could not load circle groups right now.", 500);
    }

    const result = (groups ?? []).map((group) => ({
      id: group.id,
      name: group.name,
      inviteCode: group.invite_code,
      isCreator: group.created_by === user.id,
      createdAt: group.created_at,
      members: (memberships ?? [])
        .filter((member) => member.group_id === group.id)
        .map((member) => ({
          displayName: member.display_name ?? "Member",
          isYou: member.user_id === user.id,
          joinedAt: member.joined_at,
        })),
    }));

    return jsonOk({ groups: result });
  } catch {
    return jsonError("Could not load circle groups right now.", 500);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = CreateGroupSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Check the group name.",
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

    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let inviteCode = "";
    for (let i = 0; i < 10; i += 1) {
      inviteCode += alphabet[randomInt(0, alphabet.length)];
    }

    const { data: group, error: groupError } = await supabase
      .from("circle_groups")
      .insert({
        name: parsed.data.name,
        invite_code: inviteCode,
        created_by: user.id,
      })
      .select("id, name, invite_code, created_by, created_at")
      .single();

    if (groupError || !group) {
      return jsonError("Could not create circle group right now.", 500);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();

    const { error: memberError } = await supabase
      .from("circle_members")
      .insert({
        group_id: group.id,
        user_id: user.id,
        display_name: profile?.display_name ?? null,
      });

    if (memberError) {
      return jsonError("Group created, but could not add membership.", 500);
    }

    return jsonOk(
      {
        group: {
          id: group.id,
          name: group.name,
          inviteCode: group.invite_code,
          isCreator: true,
          createdAt: group.created_at,
        },
      },
      201
    );
  } catch {
    return jsonError("Could not create circle group right now.", 500);
  }
}
