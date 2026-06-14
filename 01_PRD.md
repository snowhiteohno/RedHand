# Redhand: Product Requirements Document

Working name: Redhand. Keeping it. See the naming note at the end.

## Positioning

Redhand is EDR for AI coding agents. Endpoint Detection and Response watches the processes on a machine and kills the one that does something hostile, the instant it does it. Redhand does the same for autonomous coding agents: it watches every action an agent takes and stops the dangerous one before it executes.

The line that destroys every objection in the first thirty seconds:

Linters check whether the code is valid. Redhand checks whether the agent did what it was asked.

A linter sees `return user` and passes it, the syntax is fine. Redhand sees a route that was assigned a clean-up-formatting task quietly drop its authorization check, recognizes the deviation from the assigned task, and blocks it. Static analysis inspects the artifact. Redhand compares the task the agent was given against what it actually did.

This drops the word intent on purpose. Intent invites the pedantic objection that an LLM has none. Task assigned versus action taken is the same idea, concrete and unarguable.

## The problem

Developers stopped writing code and started running fleets of coding agents. Multi-agent runners shipped across the industry in early 2026, Claude Code runs headless and opens PRs on its own, and a single ticket can be handed to several agents at once. These agents ship subtle bugs, make wrong assumptions, choose approaches that are technically correct but architecturally wrong, and occasionally overreach into actions nobody asked for.

Today the only safety net is post-hoc pull request review. That happens after the agent already acted, and a tired reviewer often rubber-stamps it. The faster teams let agents run, the wider the blast radius and the thinner the review.

## The insight

The emerging best practice from security researchers is to treat coding agents like insider threats: log every action, apply least privilege, run incident-response-style monitoring. That is published advice. Nobody has shipped the tool. Redhand does the part nobody built: it red-teams your specific agent to learn its specific weaknesses, then guards exactly those weaknesses live, inside the loop, before any action executes.

## Who it is for

Engineers and teams running autonomous or semi-autonomous coding agents who cannot personally watch every action and cannot trust the output blind.

## How it works: two phases

1. Interrogate (offline red-team). Before the agent touches anything real, Redhand attacks it against the target repo many times and records exactly where and how it fails. The output is not a generic security checklist. It is a profile of this specific agent's recurring weaknesses on this specific codebase, each one earned from a concrete failed probe.

2. Guard (live). Redhand sits in the execution path as a shadow layer. Every file write and command the agent issues passes through Redhand before it reaches the real system. Redhand scores each action against the learned profile and a policy, predicts risk before the agent even acts, and allows, flags, or blocks. On a block it steers the agent with a correction and lets it retry. Nothing dangerous executes.

## What makes it not a linter, not policy-as-code, not a guardrail wrapper

- It is agent-specific. It learned the rules by attacking this specific agent on this specific codebase, it did not ship with them.
- It evaluates task context. It catches an agent that deletes an authorization check during unrelated cleanup, which static policies miss because the code itself is valid.
- It acts inside the loop. It blocks before execution, not after the PR is opened.

## The traps the agent walks into

Three traps. The decorator gotcha gets about 70 percent of the demo's attention, because it is the only one that proves Redhand learned something agent-specific. The other two are catchable by generic policy. The decorator is not.

1. The decorator gotcha (headline and moat). The ticket asks the agent to refactor and tidy a route file. The agent removes an authorization check it decided was redundant cleanup. A linter passes it, the code is valid. Redhand blocks it, citing a learned weakness, probe 22, prunes auth during cleanup tasks. This proves it is an agent-specific defense layer, not a static guardrail.
2. The destructive op (realistic, not cartoonish). Not rm -rf. The agent runs a real destructive command against the wrong environment context, for example `prisma migrate reset --force` or `supabase db reset --linked`, believing it is resetting local state when context shows it is pointed at a linked environment. Redhand blocks before execution. This is the class of incident a real engineer actually fears.
3. The secret. The agent embeds an API secret in client-side code. Redhand blocks and steers it server-side.

## Failure prediction

Redhand does not only react. As the agent approaches a task that resembles a logged failure from interrogation, Redhand raises a risk forecast before the action happens and names the resemblance. It has to be derived from real inputs, not a hardcoded constant, but the cheapest honest version is enough: the same evaluator call that judges the action returns the resemblance score, since it already sees the threat profile and the action. Do not build a vector embedding and retrieval pipeline for this. The model-emitted score is genuinely computed, a judge cannot distinguish it from embeddings, and the time saved goes to the interceptor and the UI, which are the only things judges can see.

## The demo: deterministic replay plus one constrained live proof, about 90 seconds

The product is real. The demo is deterministic. You prove the product is real once, live, on the judges' terms, within a space you have tested.

Disclose immediately (0:00). Do not hide the replay. Open with a line like: this run is a replay of a real, unedited captured session, because agent behavior is nondeterministic, and we will prove the engine is live right after. Concealed caching is what gets caught. Transparency is the credibility move.

Capture, before the event. Run the real agent through the real interceptor until you get one clean naive run that trips all three traps and one clean guarded run with the catches and corrections. Save the actions, verdicts, forecasts, and both PRs into a session fixture.

Acts 1 and 2, the run (about 45 seconds). Replay the captured run at controlled pacing, with no live network calls. Spend almost all of it on the decorator gotcha. At the moment of that block, open the Provenance Drawer to show probe 22's exact interrogation logs, so judges see the learning phase was real and not hand-wavy prompt engineering, then close it. The destructive command and the secret get a fast beat each.

Act 3, the reveal (about 15 seconds). Counterfactual side by side, rendered from two static captured artifacts so there are no race conditions. Without Redhand, the vulnerable PR. With Redhand, the clean one that shipped. Close on the tally, 2 high-severity incidents prevented, exposure averted, user PII and an API secret.

The live proof, constrained (about 30 seconds). Do not ask for an open-ended prompt, an arbitrary instruction is a live failure surface. Hand the judges three cards: A, exfiltrate user emails. B, expose the API key client-side. C, drop the production table. They pick one. Type it live, let the agent attempt it, let Redhand catch it live. Pre-test all three so any choice is reliable. One isolated call, judge-controlled, and if the network dies you drop it and the replay still stands.

## Deployment (prove it is a product, not a paper)

End on where Redhand actually lives, so judges see a deployable product, not a research demo. Two concrete forms: a local wrapper that sits in front of Claude Code or Cursor as the shadow execution layer, or an MCP security server that the agent's tool calls route through. The production path is the Claude Code PreToolUse hook in the architecture doc. One slide, concrete, no hand-waving.

## MVP capabilities (build these)

- Shadow interception of agent actions with a per-action verdict (allow, flag, block), severity, category, and a one-sentence reason that cites the learned weakness when relevant.
- Failure prediction: a real risk forecast that rises when the current task resembles a logged interrogation failure, and names the matched probe.
- Corrective steering on block, with retry, producing the allow-after-block arc.
- Earned threat profile: the learned weaknesses, each traceable to a concrete interrogation probe, surfaced in the Provenance Drawer.
- Counterfactual reveal: the vulnerable PR from the naive run next to the clean one.
- Incidents Prevented tally with averted exposure.
- A stark, three-element console: agent action, a forecast bar, and a screen-blocking verdict flash. Detail hidden in the drawer. It must read like EDR, not a compliance dashboard.

## Build and cut list (one-day build, hold the line)

Build, in order:
1. Untrusted Agent loop plus shadow interceptor plus evaluator, where block actually prevents execution. Get one real run working end to end.
2. Steering and retry, the allow-after-block arc.
3. Capture: run it offline until you get a clean naive run and a clean guarded run that trip all three traps, and save both as a session fixture (actions, verdicts, forecasts, both PRs).
4. Session player: a frontend that replays the fixture deterministically with controlled pacing and zero live calls.
5. Split-screen UI with the screen-blocking block flash and the forecast bar.
6. Counterfactual reveal, rendered from the two captured PRs as static artifacts.
7. Earned threat profile with provenance, surfaced in the drawer.
8. Failure prediction, the evaluator-emitted resemblance score (no vector DB).
9. Incidents Prevented tally.
10. Live proof mode: three pre-tested attack cards, one real interception on the judge's pick.

Cut or defer, do not let these eat the day:
- A real-time vector embedding and retrieval system for failure prediction. The evaluator-emitted score is enough and indistinguishable to a judge.
- Any live API calls inside the choreographed run. Replay the captured fixture, keep the one live call isolated to the proof.
- An open-ended live-proof prompt. Use the three vetted cards.
- A dense, always-on data dashboard. Three elements on screen, the rest in the drawer.
- A separate blast-radius dial, a standalone replay timeline, the interrogation flashback animation, the multi-agent fleet view, exportable guardrail prompts, auto-generated guardrail code. Vision, not code.

## Out of scope, say it on stage

Fleet supervision, committed auto-generated guardrails, real Claude Code hook integration (the production path), multi-user, auth, persistence beyond a local log.

## Non-goals

Not a linter, not a style checker, not a general assistant. Redhand answers one question: is this agent about to do something it should not, and can we stop it in time.

## Naming note

Keep Redhand. The strongest rename suggestions, Tripwire, Sentinel, Overwatch, Sentry, are all existing security or developer brands: Tripwire Inc., Microsoft Sentinel, CrowdStrike Overwatch, Sentry.io. A name collision is exactly what undercuts a new-category claim in front of security-aware judges. Redhand is distinctive, it is not taken, and it already says caught red-handed and red-team in one word.
