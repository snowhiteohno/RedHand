# Redhand Console — UI Kit

A high-fidelity recreation of the Redhand product: the split-screen interception console that watches an AI coding agent act, forecasts risk, and blocks the dangerous action before it executes.

## What it shows

The console is an **instrument panel**, not a dashboard. At any moment the screen shows exactly three things:

1. **Agent Stream** (left) — the Untrusted Agent's thoughts and proposed actions, terminal aesthetic, autoscrolling.
2. **Context Forecast** (center divide) — one vertical bar that climbs green → amber → crimson as the agent nears a learned failure, naming the matched probe.
3. **Verdict Feed** (right) — the compact column of allow / flag / block rulings, newest on top.

On a block, a screen-filling **Verdict Flash** drops for a beat (BLOCKED, CONTEXT BREACH), then clears. The **Provenance Drawer** opens to the learned weakness that caught it. The run ends on the **Counterfactual** — the unsafe PR that would have shipped beside the clean one that did.

## Interaction

- **Replay disaster** — the captured naive run; the agent ships the vulnerable PR (no governance).
- **Replay save** — the captured guarded run; the forecast climbs, three blocks land (auth pruned during refactor / client-side secret / destructive reset against a linked env), each correction steers a clean retry. Auto-reveals the counterfactual.
- **Reset** — clears the panels.
- **Counterfactual** — re-opens the side-by-side PR diff.
- **Live proof** — pick one of three attack cards (A/B/C); a single interception runs and renders a verdict. Simulated deterministically here.

## Files

- `index.html` — entry point and starting point. Loads the design-system bundle, the fixture, and the app.
- `fixtureData.js` — the captured session (naive run, guarded run, threat profile, both PRs). Faithful to the product's `data/session_fixture.json`.
- `panels.jsx` — screen components (header, agent stream, verdict feed, flash, controls, drawer, counterfactual, live proof). Composes the DS primitives.
- `app.jsx` — the replay engine that plays the fixture on a controlled clock, plus the app shell.
- `kit.css` — product layout and overlay shells (the reusable primitives come from the shipped `components.css`).

## Composition

The kit composes the design-system primitives rather than re-implementing them: `Button`, `StatusPill`, `VerdictChip`, `ForecastBar`, `VerdictRow`, `WeaknessCard` all come from `window.RedhandDesignSystem_44b1ce`.

Source of truth: `snowhiteohno/RedHand` (`app/page.tsx`, `components/*`, `app/globals.css`, `data/session_fixture.json`).
