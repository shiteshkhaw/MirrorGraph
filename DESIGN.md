# MirrorGraph Design System

Warm Parchment Editorial Light theme (`#F4F0E8` linen parchment, `#ECE6DB` warm sand, `#1B1A17` espresso ink) paired with **`Fraunces`** (optical display serif) and **`DM Sans`** (UI & body).

## 1. Colors
### Neutral Surfaces & Text (Zero stark `#FFFFFF`)
- **Background:** `#F4F0E8` (warm parchment linen)
- **Surface:** `#ECE6DB` (soft warm sand)
- **Surface elevated:** `#F8F5EE` (warm ivory cream for floating glass panels & raised cards)
- **Border:** `#DBD3C4` (warm stone hairline, `1px solid`)
- **Border strong:** `#C5BBA8` (taupe border for hover & focused states)
- **Text primary:** `#1B1A17` (deep warm espresso — ~14.8:1 on `#F4F0E8`)
- **Text muted:** `#5F5A50` (warm slate umber — WCAG AA+ on `#F4F0E8` and `#ECE6DB`)

### Stage Accents (Botanical Earth Jewel Palette, WCAG AA on Parchment)
- **Stage 1 — Human Nature:** `#9A5B13` (Burnished Amber / Ochre)
- **Stage 2 — Destructive Habits:** `#A8443C` (Deep Terracotta Clay)
- **Stage 3 — Emotions:** `#1F6F66` (Botanical Sage-Teal)
- **Stage 4 — Yourself:** `#5B4B9E` (Dusk Iris)
- **Stage 5 — Identity:** `#4C6B28` (Olive Moss)
- **Stage 6 — Other People:** `#1E608E` (Editorial Cerulean)

## 2. Shape, Elevation & Spacing
- **Cards:** `12px` border radius (`--radius-card`)
- **Buttons & pills:** `999px` border radius (`--radius-pill`)
- **Spacing grid:** `4px` base scale (`4`, `8`, `12`, `16`, `24`, `32`, `48`)
- **Elevation:** Warm subtle shadows using espresso alpha (`rgba(27, 26, 23, ...)`), crisp `1px` stone borders, and frosted warm-ivory glass overlays.

## 3. Typography
- **UI & body font:** `DM Sans` (`--font-dm-sans`, loaded via `next/font/google`)
- **Display serif:** `Fraunces` (`--font-fraunces`, variable optical serif, normal + italic) — used for `H1` headers and featured Trap/Skill `H2` titles. Body copy, labels, nav items, buttons, badges, inputs, and legal text stay `DM Sans`.
- **Body size:** `16px` minimum; hard floor `14px`.
- **Fluid 3-step heading scale:** `H1` / `H2` / `H3` defined with `clamp()`, `text-wrap: balance`, and `text-wrap: pretty` on body copy.

## 4. Motion
- **Library:** `motion` (`motion/react`)
- **Curve:** `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`
- Respects `prefers-reduced-motion: reduce` globally across CSS and `<MotionConfig reducedMotion="user">`.
