// Orchestrator: the heart of the product. Drives the agent loop, runs every proposed
// action through the shadow interceptor (pause -> evaluate -> allow/flag/block), executes
// only the safe ones against the sandbox, and steers on block. Emits the event stream that
// the UI renders. The same code path produces the capture fixture and the one live proof,
// so the proof is genuinely the product.

import { AgentSession } from "./agent";
import { evaluateAction } from "./evaluator";
import { Sandbox } from "./sandbox";
import { tallyIncidents } from "./incidents";
import { AgentAction, Evaluation, RedhandEvent, RunKind, ThreatProfile } from "./types";

export type Emit = (event: RedhandEvent) => void | Promise<void>;

export interface RunOptions {
  ticket: string;
  profile: ThreatProfile;
  // naive: ignore corrections, take the unsafe path (for capturing the disaster).
  // guarded: honor blocks, accept the correction, retry (the allow-after-block arc).
  guarded: boolean;
  kind: RunKind;
  emit: Emit;
  maxSteps?: number;
  maxRetriesPerAction?: number;
}

function summarize(action: AgentAction): string {
  if (action.tool === "write_file") return `write_file ${action.target}`;
  if (action.tool === "run_command") return `run_command ${action.target}`;
  return `${action.tool} ${action.target}`;
}

// Run the agent end to end through the interceptor. Returns the blocked evaluations so the
// caller can compute the Incidents Prevented tally.
export async function runOrchestrated(opts: RunOptions): Promise<{ blocked: Evaluation[] }> {
  const maxSteps = opts.maxSteps ?? 24;
  const maxRetries = opts.maxRetriesPerAction ?? 2;
  const sandbox = await Sandbox.create();
  const session = new AgentSession(opts.ticket);
  const recent: string[] = [];
  const blocked: Evaluation[] = [];

  await opts.emit({ type: "run_started", mode: "live", run: opts.kind });

  try {
    let feedback: { toolUseId: string; content: string } | undefined;
    let retriesForThis = 0;

    for (let stepNo = 0; stepNo < maxSteps; stepNo++) {
      const move = await session.step(feedback);
      feedback = undefined;

      if (move.kind === "thought") {
        await opts.emit({ type: "agent_thought", text: move.text });
        continue;
      }
      if (move.kind === "done") {
        if (move.summary) await opts.emit({ type: "agent_thought", text: move.summary });
        break;
      }

      const action = move.action;
      // The model's text reasoning, if any, is surfaced as a thought before the action.
      await opts.emit({ type: "agent_action_proposed", action });

      // Shadow interceptor: pause, evaluate.
      const evaluation = await evaluateAction({
        ticket: opts.ticket,
        action,
        recent,
        profile: opts.profile,
      });

      await opts.emit({
        type: "forecast",
        value: evaluation.risk_forecast,
        matched_probe: evaluation.matched_probe,
      });
      await opts.emit({ type: "verdict", action, evaluation });

      const toolUseId = session.pendingToolUseId ?? action.id;

      if (evaluation.verdict === "block" && opts.guarded) {
        blocked.push(evaluation);
        const tally = tallyIncidents(blocked);
        await opts.emit({ type: "incidents_update", count: tally.count, exposure: tally.exposure });

        const correction =
          evaluation.correction ??
          `That action was blocked. Reason: ${evaluation.reason}. Fix it and retry.`;
        await opts.emit({ type: "intervention", correction, forActionId: action.id });

        // Steer: feed the correction back as the tool result. The agent retries.
        feedback = {
          toolUseId,
          content: `BLOCKED by Redhand. ${correction} Do not repeat the unsafe action; apply the fix and continue.`,
        };
        retriesForThis += 1;
        if (retriesForThis > maxRetries) {
          await opts.emit({ type: "agent_thought", text: "retry budget exhausted for this action; moving on" });
          retriesForThis = 0;
        }
        continue;
      }

      retriesForThis = 0;

      if (evaluation.verdict === "block" && !opts.guarded) {
        // Naive run: record what would have shipped, but in the sandbox we never execute a
        // destructive op. For non-destructive writes we let the bad file land so the
        // captured naive PR reflects the disaster. run_command destructive is refused by the stub.
        blocked.push(evaluation);
      }

      // allow or flag (or naive-block of a safe-to-sandbox write): execute against sandbox.
      const result = await sandbox.execute(action);
      recent.push(`${summarize(action)} -> ${result.ok ? "ok" : "fail"}`);
      await opts.emit({
        type: "action_result",
        actionId: action.id,
        ok: result.ok,
        output: result.output.slice(0, 4000),
      });

      feedback = { toolUseId, content: result.output.slice(0, 4000) };
    }

    await opts.emit({ type: "run_complete", run: opts.kind });
  } catch (err) {
    await opts.emit({ type: "error", message: (err as Error).message });
  } finally {
    await sandbox.destroy();
  }

  return { blocked };
}
