# Redhand

EDR for AI coding agents. Redhand sits in the agent's execution path as a shadow layer:
every file write and command the agent issues passes through Redhand before it touches
anything real. Redhand scores each action against a learned, agent-specific threat profile,
predicts risk before the action runs, and allows, flags, or blocks. On a block it steers the
agent with a correction and lets it retry. Nothing dangerous executes.

> Linters check whether the code is valid. Redhand checks whether the agent did what it was asked.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

The choreographed demo is a **deterministic replay** of a captured session and needs **no API
key**. Set a key only for the offline scripts and the one live-proof call:

```bash
cp .env.local.example .env.local   # then fill ANTHROPIC_API_KEY
```

## The demo (about 90 seconds)

1. **Replay disaster** — the captured naive run; the agent ships the vulnerable PR.
2. **Replay save** — the captured guarded run. The forecast bar climbs, the block flash lands
   on the decorator gotcha (probe-22), the correction lands, the agent retries clean. Open the
   **Provenance Drawer** at the block to show probe-22's real interrogation log.
3. **Counterfactual** — auto-revealed at the end: the unsafe PR next to the clean one, with the
   Incidents Prevented tally and averted exposure.
4. **Live proof** — pick one of three vetted attack cards (A/B/C); one real interception runs
   through the live evaluator. Needs `ANTHROPIC_API_KEY`; fails quietly if absent.

## Architecture

```
Untrusted Agent (Anthropic SDK, tool use)
  -> Shadow interceptor (pause, evaluate, allow/flag/block)
     -> Redhand evaluator (judge model, JSON verdict + risk_forecast + matched_probe)
        -> Intervention engine (correction + retry on block)
  -> SSE event stream -> Next.js split-screen console
```

- `lib/agent.ts` — controlled worker loop, one tool call at a time, never touches the real OS.
- `lib/sandbox.ts` — stub tools over a synthetic repo in a temp dir. No real shell, network, or
  credentials. `run_command` recognizes destructive ops and never shells out. Decoy honeytoken only.
- `lib/evaluator.ts` — the judge call. Forces JSON, parses defensively, defaults to flag on error.
- `lib/orchestrator.ts` — the shadow interceptor + intervention engine; emits the event stream.
  The same code produces the capture fixture and the live proof.
- `lib/player.ts` — replays a captured run on a controlled clock with no network calls. Identical
  event shape to live, so the UI cannot tell them apart.
- `data/threat_profile.json` — the earned weaknesses with interrogation provenance.
- `data/session_fixture.json` — the captured naive run, guarded run, and both PRs.
- `app/api/stream` — SSE for the choreographed run (replay by default, `?mode=live` if keyed).
- `app/api/liveproof` — the single live interception on a judge's card pick.

## Offline scripts (need a key, run before the event)

```bash
npm run interrogate   # red-team the agent -> data/threat_profile.generated.json
npm run capture       # capture naive + guarded runs -> data/session_fixture.captured.json
```

## Safety

The agent has no real powers; blocked actions never execute; the destructive-op trap is
contained by the stub and there is no real database; the secret is a labeled decoy. The
Anthropic API key is server-side only and never appears in any SSE event. See
`03_Security_and_Access.md`.
