---
version: "2026-revolut-inspired"
name: NOJ Capital · Revolut-precision UI
description: >
  Deep black canvas, high-contrast typography, hairline geometry, and elevated charcoal cards.
  Primary actions are white pills with black label text; secondary actions are hairline-outline pills.
  No pastel decoration on surfaces — atmosphere comes from subtle monochrome bloom optional behind heroes only.

colors:
  canvas: "#000000"
  canvas-soft: "#070707"
  elevated: "#0f0f0f"
  card: "#111111"
  border: "#262626"
  border-strong: "#3f3f3f"
  text: "#fafafa"
  text-secondary: "#d4d4d8"
  text-muted: "#a1a1aa"
  text-faint: "#71717a"
  inverse-surface: "#f5f5f5"
  inverse-text: "#0a0a0a"
  on-inverse-soft: "#52525b"
  primary-fill: "#ffffff"
  primary-label: "#000000"
  semantic-error: "#f87171"
  semantic-success: "#4ade80"

typography:
  family: "Inter (400–700)"
  display-weight: 700
  tracking-display: "-0.03em to -0.045em"
  body-tracking: "0.01em"
  nav: "14–15px semibold"

rounded:
  card: "16px (rounded-2xl)"
  control: "8px inputs · full pill buttons"

shadows:
  card-edge: "inset 0 1px 0 rgba(255,255,255,0.06)"
  lift: "0 24px 80px rgba(0,0,0,0.55) on featured light panels"

principles:
  - Single sans stack end-to-end (bold headlines, medium UI).
  - Precision via 1px borders and restrained elevation — not heavy skeuomorphism.
  - Featured pricing / inversion uses light panel on black canvas with lift shadow.
---

## Tailwind mapping (implementation)

Semantic keys in `tailwind.config.ts` keep legacy names for stability:

| Token | Role |
| --- | --- |
| `canvas` | Page background `#000` |
| `canvas-soft` | Secondary bands `#070707` |
| `surface-card` | Default panel `#0f0f0f` |
| `surface-strong` | Hover / nested chrome `#171717` |
| `surface-dark` | Light inversion panel `#f5f5f5` |
| `hairline` / `hairline-strong` | Borders |
| `ink` family | Text hierarchy on dark |
| `on-primary` | Label on white CTA |
| `on-dark` / `on-dark-soft` | Text on inverted light panels |

Utility classes: `ds-btn-primary`, `ds-btn-outline`, `ds-input`, `ds-card`, `.font-display` (bold condensed sans).

## Do / Don’t

**Do:** black-first layouts, white primary CTAs, hairline cards, bold display type.  
**Don’t:** light gray global canvas, serif editorial headlines for this system, saturated accent fills on buttons.
