# MirrorGraph

A private, AI-assisted personal development web app for noticing default reactions in real situations and practicing one small upgrade at a time. Self-reflection and skill-building tool — **not clinical therapy**.

Phase 1 (current): PWA-friendly web app. Phase 2 (Capacitor Android) is deferred.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + TypeScript + Tailwind v4
- **UI:** shadcn/ui + Radix + `motion` (`motion/react`)
- **Auth / DB:** Supabase (magic-link auth, Postgres with RLS)
- **AI:** Free.ai OpenAI-compatible API, called only from `/api/coach`
- **Email:** Resend (transactional + auth emails)
- **Hosting:** Vercel Hobby
- **Validation / tests:** zod, Vitest, Playwright

## Getting started

```bash
npm install
cp .env.local.example .env.local
# Fill in the env vars below
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.local.example`. Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only — account deletion & custom auth links)
- `FREE_AI_API_KEY` (server-only)
- `RESEND_API_KEY` (server-only)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`
- Optional: `FREE_AI_MODEL`, `RESEND_FROM_EMAIL`, `EMAIL_REPLY_TO`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit + component) |

## Resend templates

Copy-paste HTML templates live in `resend-templates/`. See `resend-templates/README.md` for the dashboard setup (triple-brace `{{{VAR}}}` syntax, publish step, and variable reference).

## License

Private project. All rights reserved.