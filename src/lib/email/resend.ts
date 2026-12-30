import "server-only";
import { z } from "zod";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM_EMAIL = "MirrorGraph <onboarding@resend.dev>";
const REQUEST_TIMEOUT_MS = 10_000;

const ResendSuccessSchema = z.object({
  id: z.string().min(1),
});

export interface ResendTemplate {
  id: string;
  variables: Record<string, string | number>;
}

export interface SendEmailOptions {
  to: string;
  subject?: string;
  html?: string;
  text?: string;
  template?: ResendTemplate;
  replyTo?: string;
  idempotencyKey?: string;
}

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; status: number; error: string };

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getResendFromEmail(): string {
  const configured = process.env.RESEND_FROM_EMAIL?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_FROM_EMAIL;
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeHref(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return escapeHtml(parsed.toString());
    }
    return "#";
  } catch {
    return "#";
  }
}

function renderLayout(params: {
  eyebrow: string;
  heading: string;
  bodyParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  footnote: string;
}): string {
  const safeUrl = safeHref(params.ctaUrl);
  const paragraphsHtml = params.bodyParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#1b1a17;">${p}</p>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(params.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f0e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1a17;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f0e8;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background-color:#f8f5ee;border:1px solid #dbd3c4;border-radius:16px;padding:32px 28px;">
            <tr>
              <td style="padding-bottom:20px;">
                <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background-color:#9a5b13;vertical-align:middle;margin-right:8px;"></span>
                <span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#1b1a17;vertical-align:middle;">Mirror<em style="color:#9a5b13;">Graph</em></span>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:8px;">
                <span style="display:inline-block;font-size:12px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#9a5b13;">${escapeHtml(params.eyebrow)}</span>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:16px;">
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:400;line-height:1.2;color:#1b1a17;">${escapeHtml(params.heading)}</h1>
              </td>
            </tr>
            <tr>
              <td>
                ${paragraphsHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 0 24px 0;">
                <a href="${safeUrl}" style="display:inline-block;background-color:#9a5b13;color:#f8f5ee;text-decoration:none;font-size:15px;font-weight:600;padding:12px 24px;border-radius:999px;">${escapeHtml(params.ctaLabel)}</a>
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid #dbd3c4;padding-top:16px;">
                <p style="margin:0 0 8px 0;font-size:13px;line-height:1.5;color:#5f5a50;">${escapeHtml(params.footnote)}</p>
                <p style="margin:0;font-size:12px;line-height:1.5;color:#5f5a50;word-break:break-all;">If the button doesn&apos;t work, copy and paste this link:<br />${safeUrl}</p>
              </td>
            </tr>
          </table>
          <p style="margin:16px 0 0 0;font-size:12px;color:#5f5a50;">MirrorGraph is a private self-reflection tool, not clinical therapy.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendEmail(
  options: SendEmailOptions
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "RESEND_API_KEY is not configured.",
    };
  }

  const replyTo = options.replyTo ?? process.env.EMAIL_REPLY_TO?.trim();

  // Validate: either template OR (html+text) — not both, not neither.
  const hasTemplate = Boolean(options.template);
  const hasInline = Boolean(options.html || options.text);
  if (hasTemplate && hasInline) {
    return {
      ok: false,
      status: 400,
      error: "Cannot mix template and inline html/text.",
    };
  }
  if (!hasTemplate && (!options.html || !options.text)) {
    return {
      ok: false,
      status: 400,
      error: "Either template or html+text is required.",
    };
  }

  const payload: Record<string, unknown> = {
    from: getResendFromEmail(),
    to: [options.to],
    ...(options.subject ? { subject: options.subject } : {}),
    ...(replyTo ? { reply_to: replyTo } : {}),
  };
  if (options.template) {
    payload.template = {
      id: options.template.id,
      variables: options.template.variables,
    };
  } else {
    payload.html = options.html;
    payload.text = options.text;
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  // Up to 2 attempts for transient 429 / 5xx responses
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(RESEND_API_URL, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (response.ok) {
        const json = await response.json().catch(() => null);
        const parsed = ResendSuccessSchema.safeParse(json);
        if (!parsed.success) {
          return {
            ok: false,
            status: 502,
            error: "Unexpected response from email provider.",
          };
        }
        return { ok: true, id: parsed.data.id };
      }

      if ((response.status === 429 || response.status >= 500) && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }

      return {
        ok: false,
        status: response.status,
        error: `Email provider returned status ${response.status}.`,
      };
    } catch {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      return {
        ok: false,
        status: 502,
        error: "Could not reach email provider.",
      };
    }
  }

  return {
    ok: false,
    status: 502,
    error: "Could not send email right now.",
  };
}

export async function sendSignupConfirmationEmail(params: {
  to: string;
  confirmUrl: string;
  displayName?: string;
}): Promise<SendEmailResult> {
  const greeting = params.displayName
    ? `Hi ${escapeHtml(params.displayName)},`
    : "Welcome to MirrorGraph,";

  return sendEmail({
    to: params.to,
    subject: "Confirm your MirrorGraph email",
    html: renderLayout({
      eyebrow: "Verify your email",
      heading: "One quiet click to open your space",
      bodyParagraphs: [
        greeting,
        "Thanks for creating a MirrorGraph account. Confirm your email address below to start practicing one small upgrade at a time.",
      ],
      ctaLabel: "Confirm email & sign in",
      ctaUrl: params.confirmUrl,
      footnote:
        "If you didn't create a MirrorGraph account, you can safely ignore this email.",
    }),
    text: `${params.displayName ? `Hi ${params.displayName},` : "Welcome to MirrorGraph,"}\n\nConfirm your email address to start using MirrorGraph:\n${params.confirmUrl}\n\nIf you didn't create an account, you can safely ignore this email.`,
  });
}

export async function sendMagicLinkEmail(params: {
  to: string;
  signInUrl: string;
}): Promise<SendEmailResult> {
  return sendEmail({
    to: params.to,
    subject: "Your MirrorGraph sign-in link",
    html: renderLayout({
      eyebrow: "One-time sign-in link",
      heading: "Sign in to MirrorGraph",
      bodyParagraphs: [
        "Here is your secure one-time link to open your private MirrorGraph space. No password needed.",
      ],
      ctaLabel: "Sign in to MirrorGraph",
      ctaUrl: params.signInUrl,
      footnote:
        "This link expires shortly and can only be used once. If you didn't request it, you can ignore this email.",
    }),
    text: `Sign in to MirrorGraph using this one-time link:\n${params.signInUrl}\n\nIf you didn't request this link, you can safely ignore this email.`,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
}): Promise<SendEmailResult> {
  return sendEmail({
    to: params.to,
    subject: "Reset your MirrorGraph password",
    html: renderLayout({
      eyebrow: "Password reset",
      heading: "Choose a new password",
      bodyParagraphs: [
        "We received a request to reset the password for your MirrorGraph account.",
        "Use the button below to set a new password securely.",
      ],
      ctaLabel: "Reset password",
      ctaUrl: params.resetUrl,
      footnote:
        "If you didn't ask to reset your password, your account is safe and you can ignore this email.",
    }),
    text: `Reset your MirrorGraph password using this link:\n${params.resetUrl}\n\nIf you didn't request a reset, you can safely ignore this email.`,
  });
}

export async function sendEmailChangeConfirmationEmail(params: {
  to: string;
  confirmUrl: string;
}): Promise<SendEmailResult> {
  return sendEmail({
    to: params.to,
    subject: "Confirm your new MirrorGraph email",
    html: renderLayout({
      eyebrow: "Email change",
      heading: "Confirm your updated address",
      bodyParagraphs: [
        "Please confirm this new email address for your MirrorGraph account.",
      ],
      ctaLabel: "Confirm new email",
      ctaUrl: params.confirmUrl,
      footnote:
        "If you didn't request this change, you can safely ignore this email.",
    }),
    text: `Confirm your new MirrorGraph email address:\n${params.confirmUrl}\n\nIf you didn't request this change, you can safely ignore this email.`,
  });
}
