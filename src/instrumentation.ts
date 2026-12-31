import { validateEnvironment } from "@/lib/security/env";

export async function instrumentation() {
  const { ok, missing, warnings } = validateEnvironment();
  if (!ok) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
  if (warnings.length > 0) {
    console.warn(`[MirrorGraph] ${warnings.join("; ")}`);
  }
}