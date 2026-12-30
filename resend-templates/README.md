# Resend Templates — Setup Guide

MirrorGraph can send transactional/auth emails two ways:

1. **Inline (default, no setup)** — HTML is generated in `src/lib/email/resend.ts`. Works out of the box once `RESEND_API_KEY` is set.
2. **Hosted templates (recommended for production)** — paste the HTML files in `resend-templates/` into Resend's dashboard, publish them, then call `sendEmail({ to, template: { id, variables } })`.

## How to use these templates

1. Go to https://resend.com → **Templates** → **Create template**.
2. Give it a name (e.g. `mirrorgraph-confirm-email`). Resend will use this as the `id` (alias).
3. Open the HTML editor, delete default content, paste the contents of the matching file:
   - `confirm-email.html` → alias `mirrorgraph-confirm-email`
   - `sign-in-link.html` → alias `mirrorgraph-sign-in-link`
   - `reset-password.html` → alias `mirrorgraph-reset-password`
   - `confirm-new-email.html` → alias `mirrorgraph-confirm-new-email`
4. **Variable syntax must be triple braces** `{{{VAR}}}` (Resend requirement). Already done in these files.
5. Click **Publish** (drafts cannot be sent via API).
6. In code, send with:
   ```ts
   await sendEmail({
     to: "user@example.com",
     template: {
       id: "mirrorgraph-confirm-email",
       variables: {
         DISPLAY_NAME: "Shitesh",
         CONFIRM_URL: "https://yourdomain/auth/callback?token_hash=...",
       },
     },
   });
   ```

## Variable reference

| Template | Required variables |
|---|---|
| `mirrorgraph-confirm-email` | `DISPLAY_NAME`, `CONFIRM_URL` |
| `mirrorgraph-sign-in-link` | `SIGN_IN_URL` |
| `mirrorgraph-reset-password` | `RESET_URL` |
| `mirrorgraph-confirm-new-email` | `CONFIRM_URL` |

## Notes

- Subject line is set in code (`subject` field) or in the Resend dashboard template settings. If you set it in the dashboard, you can omit `subject` in code.
- When using `template`, you **must not** also pass `html`/`text` (Resend rejects mixed content). The `sendEmail` helper enforces this.
- Resend free tier (`onboarding@resend.dev`) only delivers to the account owner's email. Verify a domain for production delivery to all users.
- `RESEND_API_KEY` and `RESEND_FROM_EMAIL` must be set in `.env.local` and Vercel env. See `.env.local.example`.
