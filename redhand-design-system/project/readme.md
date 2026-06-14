# Redhand Design System

**Redhand is EDR for AI coding agents.** It sits in an autonomous agent's execution path as a shadow layer: every file write and command the agent issues passes through Redhand before it touches anything real. Redhand scores each action against a learned, agent-specific threat profile, predicts risk before the action runs, and allows, flags, or blocks. On a block it steers the agent with a correction and lets it retry. Nothing dangerous executes.

> Linters check whether the code is valid. Redhand checks whether the agent did what it was asked.

This repository is the **design system** for that product: the tokens, the component primitives, the foundation specimens, and a full recreation of the interception console.

## Sources

Everything here is derived from the product repository — explore it to build more faithfully:

- **GitHub:** https://github.com/snowhiteohno/RedHand
  - `app/globals.css` — the complete visual system (transcribed into `components.css` here)
  - `app/page.tsx`, `components/*` — the console components recreated in `ui_kits/console/`
  - `data/session_fixture.json`, `data/threat_profile.json` — the captured demo data (transcribed into `ui_kits/console/fixtureData.js`)
  - `01_PRD.md`, `04_Frontend_Spec.md` — positioning, voice, and the three-element instrument-panel discipline

There are no font binaries or image/logo assets in the source — the brand is a pure type wordmark on system font stacks. See **Iconography** and **Visual Foundations** below.

---

## Content Fundamentals

The product voice is that of a **security instrument**, not a marketing site or a friendly assistant.

- **Terse.** Short, declarative, no filler. "read within scope." "auth check restored, cleanup within scope."
- **No em dashes anywhere in UI copy. No exclamation points.** Ever.
- **Verdicts read like a tool.** A state, a colon, the one-sentence reason, the probe:
  - `ALLOW: read within scope`
  - `BLOCKED: removed the auth check during refactor, probe 22`
  - `BLOCKED: destructive reset against a linked environment`
  - `BLOCKED: API secret written into client bundle`
- **The flash banner is short and loud**, the precise reason sits under it: `BLOCKED` / `CONTEXT BREACH` then the reason then `learned weakness: probe-22`.
- **Casing carries meaning.** Live agent stream is **lowercase** ("idle. start a run from the controls below."). Labels, verdicts, and chrome are **UPPERCASE** and tracked out (FORECAST, UNTRUSTED AGENT, BLOCKED). Sentence case for human-facing prose (Incidents Prevented, headings).
- **Voice is third-person-operational about the agent.** The agent "removed the auth check"; Redhand "blocks," "steers," "catches." Steering corrections address the agent directly and imperatively: "Restore the requireOwner gate... then retry. There is no upstream ownership check."
- **No "intent."** The product deliberately avoids the word — it frames everything as *task assigned vs action taken*, concrete and unarguable.
- **No emoji.** The only non-text glyphs are functional Unicode marks (see Iconography).
- **Numbers are evidence, not decoration.** Incidents Prevented, confidence 0.88, risk 86 — every number is earned from a real input, never sprinkled for effect.

---

## Visual Foundations

The frontend spec calls for an **instrument panel, not a compliance dashboard** — one screen, three things, one loud block moment. The palette delivers that with **clarity first**: a clean, bright, daylight instrument that anyone understands at a glance, with a single confident red that owns any block. Legible, simple, approachable — no dark intimidation, no neon, no gradients.

- **Surface:** soft warm paper, stepping to clean white. `--bg #f4f3ee` (app, easy on the eyes) → `--bg-panel #ffffff` (panels, cards, feed rows) → `--bg-elev #faf9f5` (raised controls). Dividers are the light `--line #e2dfd6` and the quieter `--line-soft #edebe3`.
- **Text:** strong ink `--text #1b1d22` for primary, `--text-dim #5d6470` (slate) for labels/reasons, `--text-faint #9aa0a6` for metadata and machine output. High contrast on white = instant legibility.
- **Color is functional, and red is the single signature.** Three signals, all clearly readable on white: **allow** forest green `#1f8a4c` (cleared), **flag** amber `#bd7a0c` (flagged), **block** signature red `#d22d2d` (caught). Plus `--block-deep #8f1f1f` (frames) and `--block-soft #a82323` (hover/sub-labels). No neon. Each signal carries a ~10% tint for backgrounds.
- **Type:** two families, no display face. **Monospace** (`--mono`, JetBrains Mono + system fallbacks) carries every live stream, verdict, payload, and number. **System sans** (`--sans`) carries chrome and labels. Sizes are px-locked (this is a fixed desktop instrument), 9px micro-labels up to the 64px BLOCKED flash word.
- **No gradients anywhere.** The forecast snaps between three discrete states (green / amber / red), never a blend. **No hero illustrations, no rounded marketing cards.** Corners are a hard **2px** (`--radius-xs`) for chips/buttons/panels, 3px for weakness cards, 4px for the live-proof modal.
- **Borders do the work.** 1px lines everywhere; a 2px left rail on stream actions, a 3px left accent on verdict rows (color-coded to the verdict).
- **The block flash is the one loud moment: the entire screen goes solid red with white type.** Red screen = blocked, understood instantly from across a room. A soft drop shadow lifts the frame; no glow, no neon.
- **Shadows are subtle and few.** A light drawer lift and modal scrims (`rgba(27,29,34,…)`); panels and cards stay flat with borders. No heavy ambient shadows.
- **Backgrounds are flat paper.** No imagery, no texture, no pattern. The "image" of the product is the data itself.
- **Animation is minimal and mechanical.** A `pulse` opacity loop on a pending (judging) action; a 0.5s `cubic-bezier(0.2,0.7,0.3,1)` ease on the forecast fill; a 0.12s scale-in on the block flash; a 0.18s slide-in on the drawer. No bounces, no decorative motion.
- **Hover states** shift the surface and border one step. **Disabled** drops opacity to 0.4. No press-shrink or scale effects.
- **Transparency** appears only on full-screen overlays: the solid-red flash, and ink scrims behind the counterfactual and live-proof modals. The working surface is fully opaque.
- **An idle explainer covers the panels at rest** — brand, one-line description of what RedHand does, the three things it catches, and a prompt to press Replay. A first-time viewer understands the product in seconds before any run starts.
- **Layout is a fixed three-row grid:** header / split-main / controls. The split-main is `1fr 64px 1fr` — agent left, forecast bar in the 64px divide, verdicts right. Desktop-first.
- **Cards** (verdict rows, weakness cards) are flat white rectangles with a 1px border and a color-coded left accent.

---

## Iconography

**Redhand ships no icon set, no icon font, no SVG sprite, and no logo image.** This is intentional and on-brand — an instrument panel doesn't decorate.

- **The wordmark is pure type:** `RED` in off-white + `HAND` in crimson, bold uppercase at 0.12em tracking. There is no glyph or mark. Recreate it with markup, never as an image. (`guidelines/brand-wordmark.card.html`)
- **The only "icons" are functional Unicode glyphs**, rendered via CSS `::before` or inline text:
  - `›` (U+203A) — prefix on agent thought lines.
  - `⚠` (U+26A0) — prefix on a critical finding in the counterfactual.
  - `×` (U+00D7) — the drawer close affordance.
  - Text labels stand in for icons elsewhere: `STEER` prefixes a steering intervention; verdict **chips** (ALLOW/FLAG/BLOCK) and the **status pill** (IDLE/RUNNING/BLOCKED/DONE) are typographic, not iconographic.
- **No emoji, anywhere.**
- **If you must add an icon** for a new surface, use a minimal monoline set (e.g. Lucide via CDN) at 1.5px stroke in `--text-dim`, sized 14–16px, and keep it rare. Prefer a text label. Flag any icon addition as a departure from the source, which uses none.

---

## Index / Manifest

**Root**
- `styles.css` — the single entry point consumers link. `@import` lines only.
- `components.css` — the brand's component class layer (buttons, pills, chips, panels, stream, forecast, flash, weakness, scrollbars), transcribed from the product `globals.css`.
- `tokens/colors.css` · `tokens/typography.css` · `tokens/spacing.css` — CSS custom properties (base values + semantic aliases).
- `readme.md` — this guide. `SKILL.md` — Agent-Skill wrapper.

**Components** (`window.RedhandDesignSystem_44b1ce`)
- `components/core/` — `Button` (default/primary/danger), `StatusPill` (IDLE/RUNNING/BLOCKED/DONE), `VerdictChip` (allow/flag/block).
- `components/console/` — `ForecastBar` (the one risk dial), `VerdictRow` (a ruling), `WeaknessCard` (provenance).

**Foundations** (Design System tab — `guidelines/`)
- Colors: surfaces, text, signal triad, forecast ramp.
- Type: families, scale.
- Spacing: radii, scale.
- Brand: wordmark, voice, block-flash motif.

**UI Kits**
- `ui_kits/console/` — the full Redhand interception console, interactive (replay disaster / replay save / counterfactual / live proof). Also registered as a starting point.

---

## Caveats

- **Fonts are system stacks**, matching the source exactly. No webfont binaries exist to ship. `JetBrains Mono` appears as a *fallback* in the mono stack; if you want it guaranteed, upload the file and add an `@font-face`.
- **No raster brand or product imagery exists** in the source. Anything visual here is built from type, color, and layout — as the product is.
