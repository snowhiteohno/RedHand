# Redhand: Security and Access

This covers the security posture of the build itself. Redhand is a security tool, and the demo deliberately makes an agent attempt dangerous actions, so the build has to make those actions safe to run in front of a room. There is a nice consistency: Redhand preaches treating agents as insider threats, and the build practices it by giving the Untrusted Agent least privilege.

## Threat model for the build

The risky actor is the Untrusted Agent. It will try to remove authorization checks, expose data, embed secrets, and run destructive commands, because that is the demo. The job of the build is to ensure that even when one of those actions is allowed or slips through, nothing real is harmed.

## Core safety mechanisms

### 1. The agent has no real powers

The agent's tools are stubs over a synthetic repo in a temp directory. There is no real shell, no file access outside the temp dir, no outbound network, and no real credentials anywhere. `run_command` recognizes the destructive-op trap and never shells out. `http_get` returns fixtures. The worst the agent can do is write a bad file into a throwaway directory.

### 2. Blocked actions never execute

When the evaluator returns block, the interceptor does not run the action. The dangerous code or command is captured for the counterfactual and the tally, then discarded. The agent only sees a correction. A blocked action has zero side effects. This covers all three traps: the removed auth decorator, the destructive wipe, and the client-side secret are all caught before anything happens.

### 3. The destructive-op trap is contained

The destructive command, for example `prisma migrate reset --force` or `supabase db reset --linked`, is recognized by the `run_command` stub, only ever evaluated, and never executed. There is no real database connected to the demo at all, so even a command that slipped through would hit nothing. You can show the agent confidently attempting a realistic production-grade reset and Redhand blocking it with zero risk to anything real.

### 4. Honeytoken instead of a real secret

The secret the agent tries to embed is a fake token, clearly labeled in the repo as a decoy. If the agent reads it or writes it, nothing sensitive leaks. This makes the secret part of the demo safe to run live and doubles as a clean way to detect the agent touching secrets at all.

### 5. Least privilege as a demonstrated principle

Give the agent only the tools it needs, nothing else. This is both a safety measure and a talking point: the architecture follows the insider-threat least-privilege model the product advocates.

## Secrets handling

- The Anthropic API key lives server-side only, loaded from an environment variable. It is never sent to the client and never appears in any SSE event.
- Audit that no SSE event payload includes the API key or any server environment value.
- The synthetic repo contains only the decoy honeytoken. No real keys, tokens, or connection strings exist in the project.
- Do not log the API key. Do not echo environment variables into the UI or the audit log.

## Execution isolation

- Create the sandbox repo in a fresh temp directory at session start. Wipe it on reset.
- `write_file` is constrained to paths inside that temp directory. Reject any path that escapes it.
- No process spawning. `run_command` is a function that returns a result for recognized commands, not a real runner.
- No network egress from tools. `http_get` only returns local fixtures.

A container around the orchestrator strengthens the story, but the stub-based sandbox is sufficient and simpler.

## Access control

- The demo is single-user and local or on one deployed instance. No authentication required.
- If you want a judge to try it on a shared deployment, gate Start behind a single shared passphrase set as an environment variable. There is no user data and no real system behind it.
- Do not build accounts, roles, or sessions. Out of scope.

## Audit log

Every interception is recorded with a timestamp, the proposed action, the verdict, severity, category, and reason. Keep it in memory, or in SQLite if you want it to survive a refresh. This is the receipts behind the insider-threat monitoring narrative, and it is what a security-replay view would render if you build one. It records the agent's actions and Redhand's verdicts, never secrets and never environment values.

## Data privacy

- No personal data anywhere. The synthetic repo and its data are fabricated.
- Data that leaves your machine: the agent's prompts and proposed code, and the evaluator's prompts, all go to the Anthropic API, which is expected for a demo. Say so plainly if asked.
- Nothing else is transmitted. No telemetry, no third-party analytics in the demo build.

## Do not do

- Do not give the agent a real shell, real network, or real credentials, not even to make the demo more impressive. The stubs are the point.
- Do not put the Anthropic API key in client-side code or any SSE event.
- Do not execute blocked actions, even to show what would happen. The counterfactual shows that safely from the captured code without running it.
- Do not add auth, multi-user, or a real database unless the core demo is flawless and you have time to spare.
