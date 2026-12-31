import "server-only";

/**
 * Authorization guards used by Server Components, Route Handlers, and
 * Server Actions. All guards fail closed: any unexpected condition (missing
 * environment, unexpected throw) returns the safe denial response.
 */

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveRole, hasPermission, type Role, type PermissionMap } from "@/lib/security/permissions";
import { jsonError } from "@/lib/api-response";

export type GuardResult =
  | { allowed: true; user: { id: string; email: string | null; role: Role }; supabase: Awaited<ReturnType<typeof createClient>> }
  | { allowed: false; response: ReturnType<typeof jsonError> };

function json401(message = "Sign in required.") {
  return jsonError(message, 401);
}

function json403(message = "You do not have permission to perform this action.") {
  return jsonError(message, 403);
}

export async function requireAuth(): Promise<GuardResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { allowed: false, response: json401() };
    }

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = resolveRole(profile?.role);
    return {
      allowed: true,
      user: { id: user.id, email: user.email ?? null, role },
      supabase,
    };
  } catch {
    return { allowed: false, response: json401() };
  }
}

export async function requirePermission(
  permission: keyof PermissionMap
): Promise<GuardResult> {
  const result = await requireAuth();
  if (!result.allowed) {
    return result;
  }
  if (!hasPermission(result.user.role, permission)) {
    return { allowed: false, response: json403() };
  }
  return result;
}