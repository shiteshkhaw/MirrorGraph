### `DESIGN.md`

```markdown
# MirrorGraph Design System

These tokens are locked. Do not introduce new colors, border radii, or font families without explicit approval.

## 1. Colors
### Neutral Surfaces & Text
- **Background:** `#0B0B0F`
- **Surface:** `#15151C`
- **Border:** `#26262F` (always `1px solid`)
- **Text primary:** `#F4F4F5`
- **Text muted:** `#A1A1AA` (meets WCAG AA contrast on `#0B0B0F`)

### Stage Accents
Used **only** for that stage's progress indicators, badges, and drill highlights. Accents are the only colored elements in the UI — everything else stays neutral.
- **Stage 1 — Human Nature:** `#F5A524`
- **Stage 2 — Destructive Habits:** `#F06A6A`
- **Stage 3 — Emotions:** `#2DD4BF`
- **Stage 4 — Yourself:** `#A78BFA`
- **Stage 5 — Identity:** `#A3E635`
- **Stage 6 — Other People:** `#38BDF8`

## 2. Shape & Spacing
- **Cards:** `12px` border radius
- **Buttons & pills:** `999px` border radius
- **Spacing grid:** `4px` base scale (`4`, `8`, `12`, `16`, `24`, `32`, `48`)

## 3. Typography
- **Font family:** `Inter` or `Geist` (loaded via `next/font`)
- **Body size:** `16px` minimum. Never render text below `14px`.
- **Headings:** Three-step scale only (H1, H2, H3).

## 4. Tailwind v4 Setup
Define all tokens inside an `@theme` block in `src/app/globals.css` so every component inherits them. Bind `--stage-accent` as a CSS variable per page/stage wrapper:

```css
@import "tailwindcss";

@theme {
  --color-bg: #0b0b0f;
  --color-surface: #15151c;
  --color-border: #26262f;
  --color-text: #f4f4f5;
  --color-muted: #a1a1aa;

  --color-stage-1: #f5a524;
  --color-stage-2: #f06a6a;
  --color-stage-3: #2dd4bf;
  --color-stage-4: #a78bfa;
  --color-stage-5: #a3e635;
  --color-stage-6: #38bdf8;

  --radius-card: 12px;
  --radius-pill: 999px;
}

:root {
  --stage-accent: var(--color-stage-1);
}