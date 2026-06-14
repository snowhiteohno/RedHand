---
name: redhand-design
description: Use this skill to generate well-branded interfaces and assets for Redhand, EDR for AI coding agents, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## What Redhand is

EDR for AI coding agents: a shadow layer that intercepts every action an autonomous coding agent takes, scores it against a learned agent-specific threat profile, and allows / flags / blocks before it executes. The UI is the demo. Build an **instrument panel**, not a compliance dashboard.

## Quick rules (full detail in README.md)

- **Concept — clarity first.** A clean, bright, daylight instrument anyone understands at a glance, with one confident red. The console opens with a plain-language explainer of what RedHand does.
- **Surface:** soft warm paper `#f4f3ee`, stepping to clean white `#ffffff` panels. Strong ink text `#1b1d22`.
- **Functional color, red is the signature:** allow forest green `#1f8a4c`, flag amber `#bd7a0c`, block signature red `#d22d2d`. All legible on white. No neon. On a block the whole screen goes solid red with white type.
- **Type:** monospace for live streams/verdicts/numbers, system sans for chrome. No webfonts, no display face.
- **Hard 2px corners. No gradients anywhere, no hero illustrations, no rounded marketing cards, no emoji, no neon.**
- **Voice:** terse, security-tool. No em dashes, no exclamation points. UPPERCASE tracked-out labels; lowercase agent stream; sentence case prose.
- **Iconography:** none shipped. Wordmark is pure type (RED + crimson HAND). Only functional Unicode glyphs (`›`, `⚠`, `×`).

## Files

- `styles.css` — link this; it imports the tokens and the component class layer.
- `tokens/` — colors, typography, spacing custom properties.
- `components.css` — the brand's component classes.
- `components/` — React primitives (Button, StatusPill, VerdictChip, ForecastBar, VerdictRow, WeaknessCard), exposed on `window.RedhandDesignSystem_44b1ce`.
- `guidelines/` — foundation specimen cards.
- `ui_kits/console/` — the full interception console, interactive; the canonical reference for composing the brand.
