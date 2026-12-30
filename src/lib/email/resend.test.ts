import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  escapeHtml,
  isResendConfigured,
  sendEmail,
  sendSignupConfirmationEmail,
} from "@/lib/email/resend";

describe("email/resend", () => {
  const originalKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;

  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalKey;
    if (originalFrom === undefined) delete process.env.RESEND_FROM_EMAIL;
    else process.env.RESEND_FROM_EMAIL = originalFrom;
  });

  it("escapes HTML special characters safely", () => {
    expect(escapeHtml(`<script>"alert('x')" & y</script>`)).toBe(
      "&lt;script&gt;&quot;alert(&#39;x&#39;)&quot; &amp; y&lt;/script&gt;"
    );
  });

  it("returns 503 result when RESEND_API_KEY is missing", async () => {
    expect(isResendConfigured()).toBe(false);
    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>Hi</p>",
      text: "Hi",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(503);
    }
  });

  it("sends signup confirmation email via Resend REST API with escaped display name", async () => {
    process.env.RESEND_API_KEY = "re_test_123456";
    process.env.RESEND_FROM_EMAIL = "MirrorGraph <hello@mirrorgraph.app>";

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ id: "email_abc123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const result = await sendSignupConfirmationEmail({
      to: "new@example.com",
      confirmUrl: "https://mirrorgraph.app/auth/callback?token_hash=abc&type=signup",
      displayName: "<b>Asha</b>",
    });

    expect(result).toEqual({ ok: true, id: "email_abc123" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    const parsedBody = JSON.parse(String(init?.body)) as {
      from: string;
      to: string[];
      html: string;
      text: string;
    };
    expect(parsedBody.from).toBe("MirrorGraph <hello@mirrorgraph.app>");
    expect(parsedBody.to).toEqual(["new@example.com"]);
    expect(parsedBody.html).toContain("&lt;b&gt;Asha&lt;/b&gt;");
    expect(parsedBody.html).not.toContain("<b>Asha</b>");
  });

  it("retries once on 5xx responses", async () => {
    process.env.RESEND_API_KEY = "re_test_123456";
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("err", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "email_retry_ok" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Retry",
      html: "<p>Test</p>",
      text: "Test",
    });

    expect(result).toEqual({ ok: true, id: "email_retry_ok" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
