# Architecture Decisions

## ADR-001: Migrate `app/` to `src/app/`
- **Context:** The initial Next.js scaffold placed `app/` at the project root, while `AGENTS.md` references `src/data/curriculum.json` and `DESIGN.md` references `src/app/globals.css`.
- **Decision:** Move `app/` → `src/app/` and update `tsconfig.json` `@/*` alias to `./src/*`.
- **Consequence:** Single consistent root for application code, components, data, and utilities.

## ADR-002: Single Font Family (`Geist`)
- **Context:** `DESIGN.md` specifies `Inter` or `Geist` via `next/font` and locks font families against unapproved additions.
- **Decision:** Keep `Geist` (`--font-geist-sans`) and remove `Geist_Mono` from `src/app/layout.tsx`.
- **Consequence:** Strict adherence to `DESIGN.md` typography rules.

## ADR-003: Strict `DESIGN.md` Token Lock Over shadcn Defaults
- **Context:** `shadcn/ui` init writes default oklch variables and custom radii/colors into `globals.css`.
- **Decision:** Back up the `DESIGN.md` `@theme` block before running `shadcn init`, then reapply it and map shadcn's semantic CSS variables (`--background`, `--foreground`, `--card`, `--border`, `--muted-foreground`, etc.) directly to the locked hex colors (`#0B0B0F`, `#15151C`, `#26262F`, `#F4F4F5`, `#A1A1AA`) and radii (`12px` card, `999px` pill).
- **Consequence:** Accessible Radix/shadcn primitives without introducing unapproved colors or radii.

## ADR-004: Canonical Lesson ID Format (`s1-01`)
- **Context:** Consistent references are required across `curriculum.json`, routes (`/lesson/[id]`), tests, and future logs.
- **Decision:** Use `s<stage>-<two-digit-index>` everywhere (e.g., `s1-01`, `s1-02`).

## ADR-005: Defer `framer-motion`
- **Context:** `framer-motion` is part of the locked stack but not needed for Step 1 scaffold or core layout verification.
- **Decision:** Do not install `framer-motion` during Step 1; add it when building interactive polish/transitions.

## ADR-006: Curriculum Frameworks Policy
- **Context:** `AGENTS.md` prohibits inventing psychology research claims.
- **Decision:** Cite verified named sources where confident (e.g., `s1-01` "Cognitive biases": Kahneman and Tversky's heuristics and biases research) and mark uncertain citations explicitly as `"to verify"` (e.g., `s1-02` "Social conditioning").

## ADR-007: Secret Hygiene (`.env.local`)
- **Context:** Free-tier API keys and Supabase keys must never be committed.
- **Decision:** Verify `.gitignore` ignores `.env.local` (covered by `.env*` on line 34). Recheck with `git check-ignore -v .env.local` once a Git repository is initialized.
