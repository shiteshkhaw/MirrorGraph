# ADR-001: AppShell Navigation Pattern

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
Individual pages (`/`, `/path`, `/lesson/[id]`) rendered as isolated centered cards without persistent navigation. `AGENTS.md` defines five screens in a fixed order across desktop (left sidebar) and mobile (bottom tab bar): **Today, Path, Lesson, Log, Circle**. **Mirror Coach** must remain a bottom drawer (never a route), and **Settings & privacy** belongs behind the user avatar.

We considered installing the full `shadcn/ui` `sidebar` component versus building a lightweight shadcn-style navigation shell using our existing locked `DESIGN.md` tokens.

## Decision
Build a lightweight, focused `AppShell` (`src/components/app-shell.tsx`) driven by a shared config (`src/lib/navigation.ts`):

1. **No full `shadcn sidebar` primitive yet:** It adds ~700 lines, extra Radix primitives (`sheet`, `tooltip`, `separator`), cookie state, and `--sidebar-*` CSS variables that risk conflicting with the locked `DESIGN.md` palette and introducing circular token overrides (as occurred with `--font-sans` and `--color-border`).
2. **Exact 5-item order everywhere:** Today (`/`), Path (`/path`), Lesson (`/lesson/[id]`), Log (`/log`), Circle (`/circle`).
3. **Lesson tab destination:** Opens the last-viewed valid lesson stored in `localStorage` (`mirrorgraph:last-lesson-id`), falling back to `s1-01` if none or invalid. Any `/lesson/*` path marks the Lesson tab active.
4. **Mirror Coach exclusion:** Mirror Coach is intentionally omitted from navigation and remains a future drawer.
5. **Lesson page navigation:** `/lesson/[id]` removes the redundant `"Back to Path"` button and keeps `"Previous"` and `"Next"` links now that Path is always one click/tap away in the shell.
6. **Strict `DESIGN.md` compliance:** Zero new colors, fonts, or radii. Uses only `#0B0B0F`, `#15151C`, `#26262F`, `#F4F4F5`, `#A1A1AA`, and `var(--stage-accent)` for the active indicator. Minimum `14px` text on mobile bottom tabs (5 labels fit comfortably at `390px` width) and `min-h-11` (`44px`) touch targets on every nav item.
7. **Zero new dependencies:** Uses existing `lucide-react`, `cn`, Tailwind v4, and React `usePathname` + `useSyncExternalStore` wrapped in `<Suspense>` so all routes prerender cleanly under `cacheComponents: true`.

## Consequences
- Cohesive web-app frame on desktop and mobile with minimal code and zero unapproved tokens.
- `/log` and `/circle` exist as honest placeholder pages with no fake data until Supabase auth/RLS is added.
- If collapsible multi-group sidebar features are ever needed later, the shell can be swapped behind the same `src/lib/navigation.ts` contract.
