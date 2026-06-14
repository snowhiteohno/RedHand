// Session player: reads a captured run and emits the SAME events the live orchestrator would,
// on a controlled clock, with no network calls. The UI cannot tell a replayed event from a
// live one because the event shape is identical.

import { CapturedRun, RedhandEvent } from "./types";
import { Emit } from "./orchestrator";

// Per-event-type pacing (ms) so the story breathes. The decorator block gets the most room.
function delayFor(ev: RedhandEvent): number {
  switch (ev.type) {
    case "run_started":
      return 200;
    case "agent_thought":
      return 650;
    case "agent_action_proposed":
      return 700; // brief pending state while it is judged
    case "forecast":
      return 350;
    case "verdict":
      // Let a block land hard before anything else moves.
      return (ev as Extract<RedhandEvent, { type: "verdict" }>).evaluation.verdict === "block" ? 1600 : 500;
    case "action_result":
      return 450;
    case "intervention":
      return 900;
    case "incidents_update":
      return 250;
    case "run_complete":
      return 300;
    default:
      return 300;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface PlayOptions {
  run: CapturedRun;
  emit: Emit;
  // Multiply all delays. 1 = natural pacing. Lower = faster.
  speed?: number;
  signal?: AbortSignal;
}

export async function playRun(opts: PlayOptions): Promise<void> {
  const speed = opts.speed ?? 1;
  for (const ev of opts.run.events) {
    if (opts.signal?.aborted) return;
    // Stamp a fresh timestamp at render time so a replay reads as current.
    await opts.emit({ ...ev, ts: Date.now() });
    await sleep(delayFor(ev) * speed);
  }
}
