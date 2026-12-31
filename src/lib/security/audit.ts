import "server-only";

/**
 * Lightweight security audit logger.
 * In production, forward these entries to a structured logging sink
 * (e.g., Vercel logs, Axiom, Sentry). For now, emits structured JSON
 * to stdout which Vercel captures.
 */

export type SecurityEvent =
  | "auth.signin.success"
  | "auth.signin.failure"
  | "auth.signout"
  | "auth.signup.success"
  | "auth.password.reset.request"
  | "auth.lockout.triggered"
  | "auth.lockout.cleared"
  | "account.delete.request"
  | "account.export.request"
  | "account.delete.success"
  | "rbac.denied"
  | "csrf.violation"
  | "rate.limit.exceeded";

export interface AuditEntry {
  event: SecurityEvent;
  userId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

export function logSecurityEvent(entry: Omit<AuditEntry, "timestamp">): void {
  const payload: AuditEntry = {
    ...entry,
    timestamp: new Date().toISOString(),
  };
  console.log(JSON.stringify({ type: "security_audit", ...payload }));
}

export function buildAuditContext(request: Request): {
  ip: string;
  userAgent: string | null;
} {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const userAgent = request.headers.get("user-agent");
  return { ip, userAgent };
}