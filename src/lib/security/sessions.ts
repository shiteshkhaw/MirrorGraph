import "server-only";

export type AuthMode = "guest" | "user";

export interface Session {
  userId: string | null;
  email: string | null;
  role: string;
  mode: AuthMode;
  // Reserved for future: anon id used to link anonymous device activity
  // to a user without storing credentials.
  anonId: string | null;
}

const GUEST_SESSION: Session = {
  userId: null,
  email: null,
  role: "guest",
  mode: "guest",
  anonId: null,
};

export function isSessionUser(session: Session): session is Session & { userId: string } {
  return session.mode === "user" && Boolean(session.userId);
}

export function createGuestSession(anonId: string): Session {
  return {
    userId: null,
    email: null,
    role: "guest",
    mode: "guest",
    anonId,
  };
}

export function createUserSession(params: {
  userId: string;
  email: string;
  role: string;
}): Session {
  return {
    userId: params.userId,
    email: params.email,
    role: params.role,
    mode: "user",
    anonId: null,
  };
}

export function isGuestSession(session: Session): boolean {
  return session.mode === "guest";
}

export { GUEST_SESSION };