import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { POST } from "@/app/api/auth/resend/route";

const resendMock = vi.fn();
const signInWithOtpMock = vi.fn();
const resetPasswordForEmailMock = vi.fn();
const verifyTurnstileMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      resend: resendMock,
      signInWithOtp: signInWithOtpMock,
      resetPasswordForEmail: resetPasswordForEmailMock,
    },
  }),
}));

vi.mock("@/lib/turnstile", () => ({
  verifyTurnstileToken: (...args: unknown[]) => verifyTurnstileMock(...args),
}));

function makeRequest(body: unknown, ip = "198.51.100.10") {
  return new Request("http://localhost:3000/api/auth/resend", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/resend", () => {
  beforeEach(() => {
    resendMock.mockReset();
    signInWithOtpMock.mockReset();
    resetPasswordForEmailMock.mockReset();
    verifyTurnstileMock.mockReset();
    verifyTurnstileMock.mockResolvedValue({ success: true });
    resendMock.mockResolvedValue({ error: null });
    signInWithOtpMock.mockResolvedValue({ error: null });
    resetPasswordForEmailMock.mockResolvedValue({ error: null });
  });

  it("rejects invalid payloads with 400", async () => {
    const res = await POST(
      makeRequest({ email: "not-an-email", type: "signup", turnstileToken: "tok" }, "198.51.100.1")
    );
    expect(res.status).toBe(400);
    expect(resendMock).not.toHaveBeenCalled();
  });

  it("rejects when Turnstile verification fails", async () => {
    verifyTurnstileMock.mockResolvedValueOnce({ success: false });
    const res = await POST(
      makeRequest({ email: "a@example.com", type: "signup", turnstileToken: "bad" }, "198.51.100.2")
    );
    expect(res.status).toBe(400);
    expect(resendMock).not.toHaveBeenCalled();
  });

  it("resends signup verification email with neutral response", async () => {
    const res = await POST(
      makeRequest(
        {
          email: "NewUser@Example.com",
          type: "signup",
          turnstileToken: "ok",
          next: "/path",
        },
        "198.51.100.3"
      )
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(resendMock).toHaveBeenCalledWith({
      type: "signup",
      email: "newuser@example.com",
      options: {
        emailRedirectTo: "http://localhost:3000/auth/callback?next=%2Fpath",
      },
    });
  });

  it("resends magiclink via signInWithOtp without creating new users", async () => {
    const res = await POST(
      makeRequest(
        { email: "member@example.com", type: "magiclink", turnstileToken: "ok" },
        "198.51.100.4"
      )
    );
    expect(res.status).toBe(200);
    expect(signInWithOtpMock).toHaveBeenCalledWith({
      email: "member@example.com",
      options: {
        shouldCreateUser: false,
        emailRedirectTo: "http://localhost:3000/auth/callback?next=%2Ftoday",
      },
    });
  });

  it("resends recovery email via resetPasswordForEmail", async () => {
    const res = await POST(
      makeRequest(
        { email: "user@example.com", type: "recovery", turnstileToken: "ok" },
        "198.51.100.5"
      )
    );
    expect(res.status).toBe(200);
    expect(resetPasswordForEmailMock).toHaveBeenCalledWith("user@example.com", {
      redirectTo:
        "http://localhost:3000/auth/reset-password/callback?next=%2Ftoday",
    });
  });
});
