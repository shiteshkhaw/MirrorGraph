# ADR-003: Authentication, Public Sign-Up, Turnstile, and Route Protection

- **Status:** Accepted (updated for public-launch MVP)
- **Date:** 2026-12-28

## Context
MirrorGraph is moving from an invite-only prototype to a public-launch MVP on a strict ₹0 budget. Marketing, legal, login, and core learning screens (`/`, `/login`, `/privacy`, `/terms`, `/today`, `/path`, `/lesson/[id]`) should be public and fast, while personal/account screens (`/log`, `/circle`, `/settings`) require a signed-in user.

Next.js 16 uses `src/proxy.ts` (replacing `middleware.ts`) and async `cookies()`. With `cacheComponents: true` enabled, public layouts must avoid calling `cookies()` directly during prerendering.

## Decision

### 1. Open Magic-Link Sign-Up (`shouldCreateUser: true`) + Server-Side Turnstile
- Login lives at `/login` (`src/app/(marketing)/login/page.tsx` + `src/components/login-form.tsx`).
- The form removes all "invite list" wording and sends `POST /api/auth/request-otp` with `{ email, turnstileToken, next }`.
- A hand-written Turnstile widget (`src/components/turnstile-widget.tsx`, no wrapper package) loads Cloudflare's explicit script (`api.js?render=explicit`) and **resets after every submission**.
- `POST /api/auth/request-otp`:
  1. Applies a **per-IP sliding-window rate limit** (`5` requests / `60s`, returning `429` + `Retry-After`). Note: the in-memory limiter (`src/lib/rate-limit.ts`) covers single instances; multi-instance scale can later swap in a shared store or platform WAF.
  2. Validates payload with `zod` (`LoginEmailSchema`, non-empty `turnstileToken`, safe `next`).
  3. Verifies `turnstileToken` server-side against Cloudflare `siteverify` using server-only `TURNSTILE_SECRET_KEY` **before** calling `supabase.auth.signInWithOtp`.
  4. Calls `supabase.auth.signInWithOtp` with `shouldCreateUser: true`.
  5. Returns a neutral confirmation message for valid requests; rate-limit (`over_email_send_rate_limit` / `429`) and server errors (`>= 500`) return clear generic messages without exposing raw Supabase text.
- Local development redirect allow-list: `http://localhost:3000/**` (add the production Vercel origin before launch).
- **Supabase native CAPTCHA requirement:** Supabase Auth's native CAPTCHA protection must be configured with the **same Turnstile site/secret keys** so attackers cannot bypass `/api/auth/request-otp` by calling Supabase Auth directly with the public anon key. *Important single-use token note:* Cloudflare Turnstile tokens can only be verified once. Because `/api/auth/request-otp` calls `siteverify` before `signInWithOtp`, it does not forward the already-spent token to Supabase — reconcile the single verification hop (e.g., Supabase native CAPTCHA verifying directly or an alternative token/server flow) when turning on Supabase native CAPTCHA and verify end-to-end.

### 2. Required Security Follow-Up Before Circle Reads Go Live
- **`public.circle_posts` read policy must be replaced before Circle reads are built:** In `supabase/migrations/0001_init.sql`, `circle: members read` currently uses `using (true)` for `to authenticated`. That assumption held only for invite-only sign-ups (4–5 testers). With `shouldCreateUser: true`, **any** signed-up user could read all `circle_posts` unless `using (true)` is replaced with an explicit membership/allowlist policy first.

### 3. Route Groups and `src/proxy.ts` Protection
- **`(marketing)` group** (no sidebar/tab bar): `/`, `/login`, `/privacy`, `/terms`.
- **`(app)` group** (wrapped in `AppShell`): `/today`, `/path`, `/lesson/[id]`, `/log`, `/circle`, `/settings`.
- **Public:** `/`, `/login`, `/privacy`, `/terms`, `/today`, `/path`, `/lesson/[id]`.
- **Protected:** `/log`, `/circle`, `/settings` redirect unauthenticated visitors to `/login?next=<encoded path + search>` and fail closed if Supabase env vars are missing.
- **Signed-in `/` → `/today` redirect:** On `/`, Proxy only calls `supabase.auth.getUser()` when an `sb-*` cookie is present; signed-in visitors redirect to `/today` (copying refreshed cookies), while anonymous visitors incur zero auth latency.
- `/login`, `/auth/callback`, and `/api/*` bypass redirects so auth routes cannot self-redirect.
- Matcher excludes `_next/static`, `_next/image`, and `favicon.ico`.

### 4. Publishable Key vs. Server-Only Admin Client
- `src/lib/supabase/client.ts` and `src/lib/supabase/server.ts` use **only** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `src/lib/supabase/admin.ts` is guarded with `import "server-only"` and reads `SUPABASE_SERVICE_ROLE_KEY`. It is used **solely** by `POST /api/account/delete` after verifying the caller's session via `getUser()` and explicit `{ confirmation: "DELETE" }`, deleting only `user.id` (which cascades user rows via `on delete cascade`).
- `GET /api/account/export` uses the publishable-key server client under RLS (no service role).

### 5. Open-Redirect Defense & Sign-Out
- `src/lib/safe-redirect.ts` decodes once and allows only single-leading-`/` relative paths, defaulting to `/today` in `/auth/callback` and `/login`.
- `src/app/auth/actions.ts` defines `signOutAction()` (`"use server"`), redirecting to `/`.
- `AppShell` Settings menu links to `/settings`, `/login` (`Sign in`), and the `signOutAction` form (`Sign out`) without calling `cookies()` during layout prerendering.

## Consequences
- Public pages remain fast and statically prerenderable under `cacheComponents: true`.
- Open sign-up is guarded by Turnstile + per-IP rate limiting (with the Supabase native CAPTCHA + single-use token note tracked above).
- Account export and deletion work directly from `/settings` with minimal privilege.
