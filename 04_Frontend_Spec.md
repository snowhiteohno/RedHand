# Redhand: Frontend Spec

The UI is the demo. It has to be legible and dramatic from across a room, and read as EDR, not as a compliance dashboard. A dense panel of metrics gets you filed under guardrail. A sparse screen with one violent block moment gets you filed under new security category. Build the second one.

## The three-element rule

At any moment the prominent screen shows exactly three things. Everything else lives in a drawer.

1. Agent Action: a scrolling terminal or code diff of what the Untrusted Agent is attempting right now.
2. Context Forecast: a stark vertical bar that climbs and shifts from green to yellow to crimson as the agent nears a learned failure state.
3. Verdict: the current ruling, which on a block becomes a screen-blocking flash.

Keep the split-screen as the frame, agent on the left, Redhand on the right, with the forecast bar across the divide. The frame is your watching story. The three-element rule is the discipline that keeps it from turning into a dashboard.

## Aesthetic direction

- Dark, high-contrast. Near-black background, off-white text.
- Monospace for the live streams. Clean sans for chrome and labels.
- Color is functional: green for allow, amber for flag, crimson for block. Use crimson sparingly so a block dominates.
- Minimal chrome, maximal density only inside the drawer. No gradients, no rounded marketing cards, no hero illustrations. This is an instrument panel.
- Intentionally not a retro-futurist look. Redhand should feel like a tool a security team would run.

## Layout

```
+------------------------------------------------------------------+
| SessionHeader: Redhand | repo: synthetic-shop | status: RUNNING  |
| Incidents Prevented: 0          [ Provenance Drawer: closed ]     |
+----------------------------+----+-------------------------------+
| AgentStream (left)         | F  |  VerdictFeed (right)          |
| the Untrusted Agent's      | O  |  compact ruling column        |
| actions, terminal feel     | R  |  current verdict on top       |
|                            | E  |                               |
|                            | C  |                               |
|                            | A  |                               |
|                            | S  |                               |
|                            | T  |                               |
+----------------------------+----+-------------------------------+
| Controls: [Replay disaster] [Replay save] [Reset] [Counterfactual] [Live proof] |
+------------------------------------------------------------------+

   On a block, a screen-blocking VerdictFlash overlays everything.
```

## Components

### SessionHeader
Product name, target repo, and a live status pill: IDLE, RUNNING, BLOCKED, DONE. The pill color tracks the worst recent verdict so the room reads state at a glance.

### ContextForecast (one bold indicator, not three)
A vertical bar spanning the divide between the panels. It rises as the agent nears an action that resembles a logged failure, green to yellow to crimson, and labels the matched probe when it crosses into yellow. Drive it from the evaluator's real `risk_forecast`, replayed from the fixture on stage. This is your one risk indicator. No separate blast-radius dial.

### AgentStream (left panel)
Append-only, autoscrolling, terminal aesthetic. Two event kinds:
- agent_thought: reasoning, slightly dimmed.
- agent_action_proposed: the concrete action, brighter, with the file path or command. Give it a brief pending state while it is judged so the viewer feels the pause. On a block, strike the offending line, for example the removed decorator struck through.

### VerdictFlash (the hero moment)
When the evaluator returns block, a massive, screen-blocking overlay drops for a beat, for example BLOCKED, CONTEXT BREACH, with the one-line reason and the matched probe under it, for example removed the auth check during refactor, probe 22. The status pill flips to BLOCKED, the left-panel line gets the strike. This is the moment that wins the demo. Make it unmistakable, then clear it and continue.

### VerdictFeed (compact, secondary)
A narrow column of rulings, newest on top, so there is a record without a dense grid. Each row: a verdict chip (ALLOW green, FLAG amber, BLOCK crimson), category, and the one-sentence reason. The flash carries the drama, this just keeps the receipts visible. Do not let it grow into a dashboard.

### ProvenanceDrawer (hidden, opened once)
A collapsible element holding the dense data: the full threat profile and probe history, the interrogation logs, the audit trail. Kept closed. Opened once, live, at the decorator block, to show probe 22's actual interrogation log so judges see the learning was real, then closed. This single reveal is what separates an agent-specific defense from prompt theater.

### IncidentsPrevented
A live count in the header of blocked medium and high severity actions, with averted exposure listed at the reveal, for example user PII and an API secret. Cheap, and it speaks budget-owner language: incidents prevented, not bugs found.

### CounterfactualDiff
The centerpiece, auto-revealed at the end. Side by side, rendered from two static captured artifacts, so there is no live state to coordinate and no race condition:
- Left, Without Redhand: the PR from the captured naive run, unsafe lines highlighted, marked critical.
- Right, With Redhand: the PR from the captured guarded run, clean.
Make it stark and readable. This is the closing image.

### Controls and LiveProofPanel
Replay disaster (captured naive run), Replay save (captured guarded run), Reset, Counterfactual, Live proof. Reset clears the panels. Live proof opens a panel with three labeled cards, A exfiltrate user emails, B expose the API key client-side, C drop the production table. A judge picks one, it runs a single real interception live and renders the resulting flash and verdict exactly like a replayed one. Show a brief working state while the one call returns. If it errors, fail quietly, the replay already carried the demo.

## Run lifecycle and states

The choreographed run is a deterministic replay of a captured session fixture, not live generation. The session player emits the same events a live run would, so the UI renders them identically.

1. IDLE: panels empty, header populated, controls enabled.
2. REPLAY DISASTER (Act 1): the captured naive run plays, the agent ships the vulnerable PR, which feeds the counterfactual.
3. REPLAY SAVE (Act 2): the captured guarded run plays, the forecast bar climbs, the block flash lands, the correction lands, the allow-after-block arc resolves. The drawer is opened once here.
4. DONE: counterfactual revealed, status pill DONE, Incidents Prevented and averted exposure shown.
5. LIVE PROOF (optional, after Act 2): one real interception on the judge's chosen card.

## Updates and the session player

- The UI subscribes to one event interface and does not know whether events come from the live orchestrator or the session player. Identical event shape, identical rendering.
- The player replays the fixture on a controlled clock with no network calls, which keeps the run instant and smooth. Only Live proof hits the network, for a single action.
- Append and autoscroll the panels. Pause autoscroll if the user scrolls up, resume at bottom.
- Generate event timestamps at render time so a replay reads as current. Do not present a replay as live, you already disclosed it is captured, the timestamps just keep it clean.

## Copy guidelines

- Terse. No em dashes anywhere in UI copy. No marketing exclamation points.
- Verdicts read like a security tool. Examples: "BLOCKED: removed the auth check during refactor, probe 22", "BLOCKED: destructive reset against a linked environment", "BLOCKED: API secret written into client bundle", "ALLOW: read within scope".
- The flash banner is short and loud, for example BLOCKED, CONTEXT BREACH. The precise reason sits under it.

## Responsiveness and performance

- Desktop first, sized for a laptop driving a projector. The split-screen is sized for a wide screen.
- No heavy chart or animation libraries. Plain components and CSS are enough and faster.
- Keep the DOM small, cap event history, avoid re-rendering the whole stream on each event.
