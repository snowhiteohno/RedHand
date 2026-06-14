"use client";

export function Controls({
  busy,
  counterfactualReady,
  onReplayDisaster,
  onReplaySave,
  onReset,
  onCounterfactual,
  onLiveProof,
}: {
  busy: boolean;
  counterfactualReady: boolean;
  onReplayDisaster: () => void;
  onReplaySave: () => void;
  onReset: () => void;
  onCounterfactual: () => void;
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
      <button className="btn" disabled={!counterfactualReady} onClick={onCounterfactual} title={counterfactualReady ? "" : "run the guarded replay first"}>
        Counterfactual
      </button>
      <button className="btn" disabled={busy} onClick={onLiveProof}>
        Live proof
      </button>
    </div>
  );
}
