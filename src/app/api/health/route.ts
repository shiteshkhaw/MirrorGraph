import { jsonOk } from "@/lib/api-response";

export async function GET() {
  // Booleans only — never expose secrets, URLs, or project identifiers.
  return jsonOk({
    ok: true,
    timestamp: new Date().toISOString(),
    services: {
      supabaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
      turnstileConfigured: Boolean(
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
          process.env.TURNSTILE_SECRET_KEY
      ),
      accountDeleteConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
  });
}
