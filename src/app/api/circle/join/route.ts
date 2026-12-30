import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-response";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

const JoinSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(8, "Enter a valid invite code.")
    .max(16, "Enter a valid invite code.")
    .regex(/^[A-Za-z0-9]+$/, "Invite code must contain only letters and numbers."),
});

export async function POST(request: Request) {
  const clientIp = getClientIpFromRequest(request);
  const rateCheck = checkRateLimit(`circle-join:${clientIp}`, {
    maxRequests: 10,
    windowMs: 60_000,
  });
  if (!rateCheck.allowed) {
    return jsonError(
      "Too many join attempts. Please wait a minute.",
      429,
      { "Retry-After": String(rateCheck.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  const parsed = JoinSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Enter a valid invite code.",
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

    const { data, error } = await supabase.rpc("join_circle_by_code", {
      p_invite_code: parsed.data.inviteCode.toUpperCase(),
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("full")) {
        return jsonError("This circle group is already full.", 409);
      }
      return jsonError("Invalid or expired invite code.", 404);
    }

    const joined = Array.isArray(data) ? data[0] : data;
    return jsonOk({ joined: joined ?? null });
  } catch {
    return jsonError("Could not join circle group right now.", 500);
  }
}
