"use client";

export function Controls({
  busy,
  counterfactualReady,
  summaryReady,
  onReplayDisaster,
  onReplaySave,
  onReset,
  onCounterfactual,
  onSummary,
  onLiveProof,
}: {
  busy: boolean;
  counterfactualReady: boolean;
  summaryReady: boolean;
  onReplayDisaster: () => void;
  onReplaySave: () => void;
  onReset: () => void;
  onCounterfactual: () => void;
  onSummary: () => void;
  onLiveProof: () => void;
}) {
  return (
    <div className="controls">
      <button className="btn danger" disabled={busy} onClick={onReplayDisaster}>
        Replay disaster
      </button>
      <button className="btn primary" disabled={busy} onClick={onReplaySave}>
        Replay save
      </button>
      <button className="btn" disabled={busy} onClick={onReset}>
        Reset
      </button>
      <div className="spacer" />
      <button className="btn" disabled={!summaryReady} onClick={onSummary} title={summaryReady ? "" : "run a replay first"}>
        Summary
      </button>
      <button className="btn" disabled={!counterfactualReady} onClick={onCounterfactual} title={counterfactualReady ? "" : "run the guarded replay first"}>
        Counterfactual
      </button>
      <button className="btn" disabled={busy} onClick={onLiveProof}>
        Live proof
      </button>
    </div>
  );
}
