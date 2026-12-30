# ADR-002: Database Schema and Row Level Security

- **Status:** Accepted (updated with migrations `0002` and `0003`)
- **Date:** 2026-12-28

## Migrations (Run in Order)
1. `supabase/migrations/0001_init.sql` — `entries`, `drills`, `circle_posts`, initial RLS & indexes.
2. `supabase/migrations/0002_rls_and_circle_members.sql` — owner-only `UPDATE` policy on `drills`, introduces `circle_members`, replaces open `using (true)` read policy on `circle_posts`.
3. `supabase/migrations/0003_profiles_circles_coach_and_hardening.sql` — non-recursive `SECURITY DEFINER` helpers (fixes Postgres `42P17` self-recursion on `circle_members`), `updated_at` triggers, `profiles` (auto-created via `on_auth_user_created`), `circle_groups` + `join_circle_by_code()` RPC, metadata-only `coach_logs`, and composite indexes.

## Key Security Guarantees
- **Static curriculum only:** `src/data/curriculum.json` is never stored in Postgres. Every lesson/skill column enforces `^s[1-6]-(0[1-9]|1[0-2])$`.
- **Anon key is public by design; RLS protects data:** Zero policies are granted to `anon`. Every policy targets `to authenticated`.
- **Non-recursive membership checks:** `public.is_circle_member(uuid)` and `public.shares_circle_with(uuid)` run with `SECURITY DEFINER` and locked `SET search_path = ''`, avoiding self-referential RLS recursion.
- **Private circle invites:** `circle_groups.invite_code` is never publicly selectable. Joining requires calling `public.join_circle_by_code(text)`, capped at 12 members per private group.
- **Zero raw AI text stored:** `public.coach_logs` stores only `(id, user_id, lesson_id, created_at)` to enforce the daily Groq quota (`10 / 24h`). All user text sent to `/api/coach` is PII-redacted via `src/lib/pii-redact.ts` before calling Groq (`llama-3.3-70b-versatile`, overridable via `GROQ_MODEL`), and every response is validated with `zod`.
- **Typed schema:** `src/lib/supabase/database.types.ts` mirrors all tables and RPC functions.
