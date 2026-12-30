import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = (searchParams.get("type") as EmailOtpType | null) ?? "recovery";
  const safeNext = getSafeRedirectPath(searchParams.get("next"), "/today");

  try {
    const supabase = await createClient();

    // Token-hash verification (used by custom Resend recovery links)
    if (tokenHash && typeParam === "recovery") {
      const { error } = await supabase.auth.verifyOtp({
        type: "recovery",
        token_hash: tokenHash,
      });

      if (error) {
        return NextResponse.redirect(
          new URL("/login?error=auth_callback_failed", request.url)
        );
      }

      return NextResponse.redirect(
        new URL(
          `/reset-password?next=${encodeURIComponent(safeNext)}`,
          request.url
        )
      );
    }

    // PKCE code exchange (used by Supabase built-in recovery links)
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        return NextResponse.redirect(
          new URL("/login?error=auth_callback_failed", request.url)
        );
      }

      return NextResponse.redirect(
        new URL(
          `/reset-password?next=${encodeURIComponent(safeNext)}`,
          request.url
        )
      );
    }

    return NextResponse.redirect(
      new URL("/login?error=auth_callback_failed", request.url)
    );
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=auth_callback_failed", request.url)
    );
  }
}
