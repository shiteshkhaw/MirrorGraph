# MirrorGraph Roadmap

Phase 1 is a private, installable web app (PWA) for the builder and 4 to 5 testers on a strict ₹0 budget (free tiers only).

> **Out of scope for Phase 1:** Capacitor Android APK, native code, and home-screen widgets (Phase 2).

## Step 1 — Project Scaffold (current)
- [x] Migrate `app/` → `src/app/` and update `tsconfig.json` alias (`@/*` → `./src/*`)
- [x] Configure Tailwind v4 locked tokens from `DESIGN.md` in `src/app/globals.css`
- [x] Load `Geist` via `next/font/google` (single font family; `Geist_Mono` removed)
- [x] Verify `.env.local` is ignored by `.gitignore` (`.env*`)
- [ ] Install and configure `shadcn/ui` (`button`, `card`, `badge`) with tokens mapped to `DESIGN.md`
- [ ] Install `zod` and Vitest (`vitest`, `@vitejs/plugin-react`, `jsdom`, Testing Library)
- [ ] Add `PROJECT/` docs (`ROADMAP.md`, `ARCHITECTURE.md`, `DECISIONS.md`)
- [ ] Pass `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`

## Step 2 — Stage 1 Vertical Slice (next)
- [ ] `src/data/curriculum.json` with `s1-01` ("Cognitive biases") and `s1-02` ("Social conditioning")
- [ ] `src/lib/curriculum.ts` with `zod` schema, stage metadata, and typed lookup helpers
- [ ] `src/components/trap-card.tsx` (`Trap → Insight → Challenge` flow)
- [ ] `src/components/stage-map.tsx` (6-stage map with fog-of-war locks)
- [ ] `/path` and `/lesson/[id]` routes (verify static build under `cacheComponents: true`)
- [ ] Vitest unit tests for curriculum validation, `TrapCard`, and `StageMap`

## Later Milestones
- Populate remaining 70 skills verbatim in `src/data/curriculum.json` (72 total across 6 stages)
- Build 5-screen navigation shell (Today, Path, Lesson, Log, Circle) — mobile bottom tab bar + desktop left sidebar
- Add Framer Motion transitions (deferred until after Step 1/2 foundation)
- Supabase magic-link auth + Postgres schema with Row Level Security (user avatar → Settings & privacy)
- `/api/coach` server-only OpenRouter route (`openrouter/free`), user-initiated only, PII redaction (unit-tested with Vitest), strict `zod` output validation, Mirror Coach bottom drawer (not a route)
- 1 Playwright E2E flow + PWA manifest/service worker
