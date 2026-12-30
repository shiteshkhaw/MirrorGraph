# MirrorGraph: Agent Instructions

Read this file and `DESIGN.md` before any task. Follow both strictly unless the user explicitly overrides a rule in the current request.

## 1. Product Overview
MirrorGraph is a private, AI-assisted personal development web app for noticing default reactions in real situations and practicing one small upgrade at a time. It is a self-reflection and skill-building tool, **not clinical therapy**.

- **Phase 1 (current):** Website only, installable as a PWA.
- **Phase 2 (future — do not build yet):** Capacitor Android APK wrapping the same web app. Do not write native code or home-screen widgets.
- **Audience & budget:** Builder + 4 to 5 private testers. Strict **₹0 budget** (free tiers only).

## 2. Locked Tech Stack
- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS v4
- **UI & motion:** shadcn/ui (component base), Radix primitives, `motion` (`motion/react`)
- **Auth & database:** Supabase (magic-link auth, Postgres with Row Level Security)
- **AI:** Free.ai OpenAI-compatible API (`https://api.free.ai/v1`, `FREE_AI_API_KEY` required; `FREE_AI_MODEL` optional, defaults to `auto`), called **only** from `/api/coach`
- **Hosting:** Vercel Hobby
- **Validation & testing:** `zod` (all external & AI payloads), Vitest (unit tests), Playwright (1 E2E flow)

## 3. Product Structure (5 Screens)
Same order on mobile (bottom tab bar) and desktop (left sidebar):
1. **Today:** One micro-rep + "Caught Myself" button (default landing)
2. **Path:** Six-stage map with fog-of-war locks
3. **Lesson:** The Trap Card (Trap -> Insight -> Challenge)
4. **Log:** "Caught Myself" history and recurring patterns
5. **Circle:** Optional shared takeaways from the 4 to 5 friends

- **Mirror Coach:** Bottom drawer opened from **Lesson** or **Log**. **Not a route.**
- **Settings & privacy:** Behind the user avatar.

## 4. Curriculum (6 Stages, 72 Skills Total)
Lives statically in `src/data/curriculum.json` — **never** stored in the database. Every skill from the 6 source lists below must appear verbatim in `curriculum.json` with zero omissions.

Each lesson object requires:
- `id` (e.g., `"s1-01"`)
- `stage` (1–6)
- `skill` (exact name from the list below)
- `trap` (relatable real-world scenario before jargon)
- `insight` (plain-language psychology explanation)
- `challenge` (under-2-minute real-life micro-rep)
- `framework` (named psychology/behavioral source; never invent research claims — if uncertain, mark `"to verify"`)

### Complete 72-Skill Inventory (Do Not Omit Any)

**Stage 1: Wait, Why Did I Do That? (Human Nature)**
1. Cognitive biases
2. Social conditioning
3. Reward systems
4. Human motivation
5. Social comparison
6. Group behavior
7. Loss aversion
8. Reciprocity
9. Attachment
10. Status seeking
11. Fear of rejection
12. Self-interest[cite: 1]

**Stage 2: Oh, I'm Running on Autopilot (Destructive Habits)**
1. Habit loops
2. Negative reinforcement
3. Present bias
4. Environmental cues
5. Cravings
6. Avoidance
7. Perfectionism
8. Instant gratification
9. Emotional eating
10. All-or-nothing thinking
11. Behavioral triggers
12. Relapse prevention[cite: 5]

**Stage 3: Catching the Glitch in Real Time (Emotions)**
1. Emotional labeling
2. Stress responses
3. Emotional reasoning
4. Rumination
5. Cognitive appraisal
6. Emotional avoidance
7. Acceptance
8. Self-soothing
9. Reframing
10. Mindfulness
11. Distress tolerance
12. Emotional regulation[cite: 3]

**Stage 4: Who Is Driving the Car? (Yourself)**
1. Shadow work
2. Introspection
3. Core beliefs
4. Personal values
5. Defense mechanisms
6. Emotional triggers
7. Self-image
8. Inner dialogue
9. Behavioral patterns
10. Personal history
11. Self-awareness
12. Journaling[cite: 2]

**Stage 5: Rewriting the Script (Identity)**
1. Self-concept
2. Self-image
3. Core beliefs
4. Personal narratives
5. Cognitive dissonance
6. Self-efficacy
7. Social identity
8. Personal values
9. Self-perception
10. Habit formation
11. Self-fulfilling prophecy
12. Character development[cite: 6]

*(Note: `Self-image`, `Core beliefs`, and `Personal values` intentionally appear in both Stage 4 and Stage 5. Keep all 72 entries; frame Stage 4 as uncovering them and Stage 5 as actively rebuilding them.)*[cite: 2, 6]

**Stage 6: The Multiplayer Level (Other People)**
1. Active listening
2. Empathy
3. Body language
4. Perspective-taking
5. Attachment styles
6. Social context
7. Personal boundaries
8. Communication
9. Motivations
10. Projection
11. Nonverbal cues
12. Conflict resolution[cite: 4]

## 5. Non-Negotiable Rules (Security, Safety, Privacy)
- **User-initiated AI only:** Never call `/api/coach` on page load or route transition. AI runs only on explicit button click.
- **Server-only secrets:** `FREE_AI_API_KEY` (only required AI variable; `FREE_AI_MODEL` optional) and the Supabase service role key must never appear in client code or any `NEXT_PUBLIC_` variable.
- **PII redaction before AI calls:** Strip names, emails, phone numbers, and addresses from user text before calling Free.ai. Cover redaction with Vitest unit tests.
- **Strict AI output validation:** Validate every model response with `zod` against:
  ```ts
  { blindSpot: string, reframes: [string, string, string], nextRep: string }

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
