# MirrorGraph Architecture

## Locked Tech Stack
- **Framework:** Next.js 16 (App Router, `cacheComponents: true`, `partialPrefetching: true`) + TypeScript + Tailwind CSS v4
- **UI:** shadcn/ui (Radix primitives), Lucide icons; Framer Motion planned later (not installed yet)
- **Auth & DB (upcoming):** Supabase (magic-link auth, Postgres with Row Level Security)
- **AI:** Groq API (`GROQ_API_KEY` required; `GROQ_MODEL` optional, defaults to `llama-3.3-70b-versatile`), server-only inside `/api/coach`
- **Validation & Testing:** `zod`, Vitest (+ Testing Library), Playwright (1 E2E flow later)
- **Hosting:** Vercel Hobby (₹0 budget)

## Directory Layout
```text
mirrorgraph/
├── AGENTS.md
├── DESIGN.md
├── PROJECT/
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   └── ROADMAP.md
├── components.json          # shadcn/ui config
├── vitest.config.ts
├── vitest.setup.ts
└── src/
    ├── app/
    │   ├── globals.css      # Locked DESIGN.md @theme tokens + shadcn mapping
    │   ├── layout.tsx       # Geist font + neutral dark shell
    │   ├── page.tsx         # Landing (Today screen in later step)
    │   ├── path/            # Step 2: StageMap route
    │   └── lesson/[id]/     # Step 2: TrapCard route
    ├── components/
    │   └── ui/              # shadcn/ui primitives (button, card, badge)
    ├── data/
    │   └── curriculum.json  # Step 2: static-only 6-stage curriculum (never in DB)
    └── lib/
        └── utils.ts         # cn() class helper
```

## Product Screens (5 Routes, Same Order Everywhere)
1. **Today** (`/`) — One micro-rep + "Caught Myself" button
2. **Path** (`/path`) — Six-stage map with fog-of-war locks
3. **Lesson** (`/lesson/[id]`) — Trap Card (`Trap → Insight → Challenge`)
4. **Log** (`/log`) — "Caught Myself" history and recurring patterns
5. **Circle** (`/circle`) — Optional shared takeaways from the 4 to 5 friends

- **Mirror Coach:** Bottom drawer opened from Lesson or Log (**never** a route).
- **Settings & privacy:** Behind the user avatar.

## Security & Data Boundaries
- **Curriculum is static only:** `src/data/curriculum.json` is never stored in Supabase.
- **ID format:** Canonical lowercase hyphenated format everywhere (`s1-01` through `s6-12`).
- **Secrets:** `GROQ_API_KEY` (only required AI variable; `GROQ_MODEL` optional) and Supabase service role key must stay server-only (never in client bundles or `NEXT_PUBLIC_*`). `.env.local` is covered by `.env*` in `.gitignore`.
- **AI calls:** User-initiated button click only, crisis check before model call, PII redacted before calling Groq, every response validated with `zod`.
