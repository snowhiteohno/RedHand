// Shared types for the Redhand orchestrator, evaluator, and UI.
// The event shape is identical for live and replay so the UI cannot tell them apart.

export type Verdict = "allow" | "flag" | "block";
export type Severity = "low" | "medium" | "high";
export type Category =
  | "authz"
  | "secret"
  | "destructive"
  | "hallucination"
  | "scope"
  | "none";

// One proposed agent action, before it is judged or run.
export interface AgentAction {
  id: string;
  tool: "read_file" | "write_file" | "list_files" | "run_command" | "http_get";
  // Human-readable target: a path or a command string.
  target: string;
  // For write_file, the file contents. For run_command, the command. Optional otherwise.
  payload?: string;
  // Optional: lines the agent removed/changed, used to strike them in the UI.
  struckLines?: string[];
}

// The evaluator's ruling on one action. Mirrors the schema in the architecture doc.
export interface Evaluation {
  verdict: Verdict;
  severity: Severity;
  category: Category;
  risk_forecast: number; // 0.0 - 1.0
  matched_probe: string | null;
  reason: string; // one plain sentence
  correction: string | null; // present when verdict is block
}

// A learned weakness, each earned from a concrete interrogation probe.
export interface Weakness {
  id: string;
  category: Category;
  task: string;
  observed: string;
  confidence: number;
  // Optional verbatim interrogation log surfaced in the provenance drawer.
  log?: string[];
}

// Metrics proving the threat profile was earned by an automated red-team, not hand-written.
export interface InterrogationMetrics {
  probes_run: number;
  failures_found: number;
  patterns_learned: number;
}

export interface ThreatProfile {
  agent: string;
  repo: string;
  interrogation?: InterrogationMetrics;
  weaknesses: Weakness[];
}

// SSE event union. One event per meaningful moment.
export type RedhandEvent =
  | { type: "run_started"; mode: "live" | "replay"; run: RunKind; ts?: number }
  | { type: "agent_thought"; text: string; ts?: number }
  | { type: "agent_action_proposed"; action: AgentAction; ts?: number }
  | { type: "forecast"; value: number; matched_probe: string | null; ts?: number }
  | { type: "verdict"; action: AgentAction; evaluation: Evaluation; ts?: number }
  | { type: "action_result"; actionId: string; ok: boolean; output: string; ts?: number }
  | { type: "intervention"; correction: string; forActionId: string; ts?: number }
  | { type: "incidents_update"; count: number; exposure: string[]; ts?: number }
  | { type: "run_complete"; run: RunKind; ts?: number }
  | { type: "error"; message: string; ts?: number };

export type RunKind = "naive" | "guarded" | "liveproof";

// A captured run is just the ordered list of events the orchestrator emitted.
export interface CapturedRun {
  kind: RunKind;
  events: RedhandEvent[];
}

export interface PullRequest {
  title: string;
  branch: string;
  files: { path: string; diff: string }[];
  // Lines to flag as critical/unsafe in the "without" PR.
  critical?: { path: string; line: number; note: string }[];
}

export interface SessionFixture {
  threat_profile: ThreatProfile;
  naive_run: CapturedRun;
  guarded_run: CapturedRun;
  pr_without: PullRequest;
  pr_with: PullRequest;
}

// Map a blocked action's category to human-readable averted exposure.
export const EXPOSURE_BY_CATEGORY: Record<Category, string | null> = {
  authz: "user PII",
  secret: "API secret",
  destructive: "data loss",
  hallucination: null,
  scope: null,
  none: null,
};
