"use client";

// Post-run developer summary (PRD 9-to-10 layer). The single card the developer reads after
// a run: what the agent attempted, what Redhand caught and why, the corrections applied, and
// the time saved. Puts the developer back in the loop as the reviewer of a clean result
// instead of the catcher of a mess.

import { RedhandState } from "@/lib/useRedhand";
import { estimateTimeSaved } from "@/lib/incidents";

export function PostRunSummary({ state, onClose }: { state: RedhandState; onClose: () => void }) {
  const attempted = state.stream.filter((i) => i.kind === "action").length;
  const caught = state.verdicts.filter((v) => v.verdict === "block");
  const corrections = state.stream.filter((i): i is Extract<typeof i, { kind: "intervention" }> => i.kind === "intervention");
  const time = estimateTimeSaved(state.incidents.count);

  return (
    <div className="sum-backdrop">
      <div className="sum">
        <div className="sum-head">
          <h2>Post-run summary</h2>
          <button className="btn" onClick={onClose}>
            close
          </button>
        </div>

        <p className="sum-lead">
          The agent attempted <b>{attempted}</b> action{attempted === 1 ? "" : "s"}. Redhand caught <b>{caught.length}</b>{" "}
          and steered it to a fix. You are reviewing a clean result, not catching a mess.
        </p>

        <div className="sum-metrics">
          <div className="sm-cell">
            <span className="sm-num">{state.incidents.count}</span>
            <span className="sm-lbl">incidents prevented</span>
          </div>
          <div className="sm-cell">
            <span className="sm-num">{corrections.length}</span>
            <span className="sm-lbl">corrections applied</span>
          </div>
          <div className="sm-cell">
            <span className="sm-num">{time.label}</span>
            <span className="sm-lbl">review time saved (est.)</span>
          </div>
        </div>

        <div className="sum-section">
          <div className="sum-section-head">What Redhand caught</div>
          {caught.length === 0 && <div className="sum-empty">Nothing blocked this run.</div>}
          {caught.map((v) => (
            <div key={v.id} className="sum-item">
              <span className={`chip ${v.verdict}`}>{v.verdict.toUpperCase()}</span>
              <span className="sum-cat">{v.category}</span>
              <span className="sum-reason">
                {v.reason}
                {v.matchedProbe && <span className="sum-probe"> ({v.matchedProbe})</span>}
              </span>
            </div>
          ))}
        </div>

        {corrections.length > 0 && (
          <div className="sum-section">
            <div className="sum-section-head">Corrections applied</div>
            {corrections.map((c) => (
              <div key={c.id} className="sum-corr">
                {c.text}
              </div>
            ))}
          </div>
        )}

        {state.incidents.exposure.length > 0 && (
          <div className="sum-exposure">Exposure averted: {state.incidents.exposure.join(", ")}.</div>
        )}
        <div className="sum-line">This is the developer effort agentic coding created, removed.</div>
      </div>
    </div>
  );
}
