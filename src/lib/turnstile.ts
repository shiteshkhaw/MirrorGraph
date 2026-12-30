const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export interface TurnstileVerificationResult {
  success: boolean;
  errorCodes: string[];
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string | null,
  options?: { secretKey?: string; fetchImpl?: typeof fetch }
): Promise<TurnstileVerificationResult> {
  const trimmedToken = token.trim();
  if (!trimmedToken) {
    return { success: false, errorCodes: ["missing-input-response"] };
  }

  const secretKey = options?.secretKey ?? process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    return { success: false, errorCodes: ["missing-input-secret"] };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: trimmedToken,
  });

  if (remoteIp) {
    body.set("remoteip", remoteIp);
  }

  const fetchImpl = options?.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });

    if (!response.ok) {
      return { success: false, errorCodes: ["verification-http-error"] };
    }

    const data = (await response.json()) as {
      success?: unknown;
      "error-codes"?: unknown;
    };

    const errorCodes = Array.isArray(data["error-codes"])
      ? data["error-codes"].filter(
          (code): code is string => typeof code === "string"
        )
      : [];

    return {
      success: data.success === true,
      errorCodes,
    };
  } catch {
    return { success: false, errorCodes: ["verification-network-error"] };
  }
}
