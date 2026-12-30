import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isResendConfigured,
  sendEmailChangeConfirmationEmail,
  sendMagicLinkEmail,
  sendPasswordResetEmail,
  sendSignupConfirmationEmail,
  type SendEmailResult,
} from "@/lib/email/resend";

export type ResendAuthEmailType =
  | "signup"
  | "magiclink"
  | "recovery"
  | "email_change";

export interface SendAuthEmailResult {
  handled: boolean;
  ok: boolean;
  status?: number;
  error?: string;
}

function canUseResendAdminFlow(): boolean {
  return (
    isResendConfigured() &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
  );
}

function buildCallbackUrl(params: {
  origin: string;
  path: "/auth/callback" | "/auth/reset-password/callback";
  tokenHash: string;
  type: ResendAuthEmailType;
  safeNext: string;
}): string {
  const url = new URL(params.path, params.origin);
  url.searchParams.set("token_hash", params.tokenHash);
  url.searchParams.set("type", params.type);
  url.searchParams.set("next", params.safeNext);
  return url.toString();
}

export async function trySendAuthEmailViaResend(params: {
  type: ResendAuthEmailType;
  email: string;
  origin: string;
  safeNext: string;
  password?: string;
  displayName?: string;
}): Promise<SendAuthEmailResult> {
  if (!canUseResendAdminFlow()) {
    return { handled: false, ok: false };
  }

  try {
    const admin = createAdminClient();
    const callbackPath =
      params.type === "recovery"
        ? "/auth/reset-password/callback"
        : "/auth/callback";

    const redirectTo = `${params.origin}${callbackPath}?next=${encodeURIComponent(params.safeNext)}`;

    let tokenHash: string | undefined;

    if (params.type === "signup") {
      if (!params.password) {
        // Passwordless signup uses magiclink link generation
        const { data, error } = await admin.auth.admin.generateLink({
          type: "magiclink",
          email: params.email,
          options: {
            redirectTo,
            ...(params.displayName
              ? { data: { display_name: params.displayName } }
              : {}),
          },
        });
        if (error) {
          return {
            handled: true,
            ok: false,
            status: error.status ?? 400,
            error: error.message,
          };
        }
        tokenHash = data.properties?.hashed_token;
      } else {
        const { data, error } = await admin.auth.admin.generateLink({
          type: "signup",
          email: params.email,
          password: params.password,
          options: {
            redirectTo,
            ...(params.displayName
              ? { data: { display_name: params.displayName } }
              : {}),
          },
        });
        if (error) {
          return {
            handled: true,
            ok: false,
            status: error.status ?? 400,
            error: error.message,
          };
        }
        tokenHash = data.properties?.hashed_token;
      }
    } else if (params.type === "magiclink") {
      const { data, error } = await admin.auth.admin.generateLink({
        type: "magiclink",
        email: params.email,
        options: {
          redirectTo,
          ...(params.displayName
            ? { data: { display_name: params.displayName } }
            : {}),
        },
      });
      if (error) {
        return {
          handled: true,
          ok: false,
          status: error.status ?? 400,
          error: error.message,
        };
      }
      tokenHash = data.properties?.hashed_token;
    } else if (params.type === "recovery") {
      const { data, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email: params.email,
        options: { redirectTo },
      });
      if (error) {
        return {
          handled: true,
          ok: false,
          status: error.status ?? 400,
          error: error.message,
        };
      }
      tokenHash = data.properties?.hashed_token;
    } else if (params.type === "email_change") {
      const { data, error } = await admin.auth.admin.generateLink({
        type: "email_change_new",
        email: params.email,
        newEmail: params.email,
        options: { redirectTo },
      });
      if (error) {
        return {
          handled: true,
          ok: false,
          status: error.status ?? 400,
          error: error.message,
        };
      }
      tokenHash = data.properties?.hashed_token;
    }

    if (!tokenHash) {
      return {
        handled: true,
        ok: false,
        status: 500,
        error: "Could not generate verification link.",
      };
    }

    const actionUrl = buildCallbackUrl({
      origin: params.origin,
      path: callbackPath,
      tokenHash,
      type:
        params.type === "signup" && !params.password
          ? "magiclink"
          : params.type,
      safeNext: params.safeNext,
    });

    let sendResult: SendEmailResult;
    switch (params.type) {
      case "signup":
        sendResult = await sendSignupConfirmationEmail({
          to: params.email,
          confirmUrl: actionUrl,
          displayName: params.displayName,
        });
        break;
      case "magiclink":
        sendResult = await sendMagicLinkEmail({
          to: params.email,
          signInUrl: actionUrl,
        });
        break;
      case "recovery":
        sendResult = await sendPasswordResetEmail({
          to: params.email,
          resetUrl: actionUrl,
        });
        break;
      case "email_change":
        sendResult = await sendEmailChangeConfirmationEmail({
          to: params.email,
          confirmUrl: actionUrl,
        });
        break;
    }

    if (!sendResult.ok) {
      return {
        handled: true,
        ok: false,
        status: sendResult.status,
        error: sendResult.error,
      };
    }

    return { handled: true, ok: true };
  } catch {
    return {
      handled: true,
      ok: false,
      status: 500,
      error: "Email delivery failed.",
    };
  }
}
