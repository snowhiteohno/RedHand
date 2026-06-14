"use client";

import { PullRequest } from "@/lib/types";
import { estimateTimeSaved } from "@/lib/incidents";

function Diff({ diff }: { diff: string }) {
  return (
    <pre className="cf-diff">
      {diff.split("\n").map((ln, i) => {
        const cls = ln.startsWith("+") ? "add" : ln.startsWith("-") ? "del" : undefined;
        return (
          <span key={i} className={cls} style={cls ? undefined : { display: "block" }}>
            {ln || " "}
          </span>
        );
      })}
    </pre>
  );
}

function Column({ pr, variant }: { pr: PullRequest; variant: "bad" | "good" }) {
  return (
    <div className={`cf-col ${variant}`}>
      <div className="cf-col-head">
        <span>{variant === "bad" ? "Without Redhand" : "With Redhand"}</span>
        <span>{variant === "bad" ? "CRITICAL" : "CLEAN"}</span>
      </div>
      <div className="cf-files">
        {pr.files.map((f) => {
          const crit = pr.critical?.filter((c) => c.path === f.path) ?? [];
          return (
            <div className="cf-file" key={f.path}>
              <div className="path">{f.path}</div>
              <Diff diff={f.diff} />
              {crit.map((c, i) => (
                <div className="cf-crit" key={i}>
                  {c.note}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CounterfactualDiff({
  prWithout,
  prWith,
  count,
  exposure,
  onClose,
}: {
  prWithout: PullRequest;
  prWith: PullRequest;
  count: number;
  exposure: string[];
  onClose: () => void;
}) {
  const time = estimateTimeSaved(count);
  return (
    <div className="cf-backdrop">
      <div className="cf-head">
        <h2>Counterfactual — the PR that would have shipped vs the PR that did</h2>
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <span className="tally">
            {count} high-severity incident{count === 1 ? "" : "s"} prevented
            {exposure.length > 0 && ` · averted: ${exposure.join(", ")}`}
          </span>
          <button className="btn" onClick={onClose}>
            close
          </button>
        </div>
      </div>
      <div className="cf-grid">
        <Column pr={prWithout} variant="bad" />
        <Column pr={prWith} variant="good" />
      </div>
      <div className="cf-foot">
        <span className="cf-time">
          Estimated {time.label} of review and debugging removed from this one run, and it compounds across every agent
          session.
        </span>
        <span className="cf-line">This is the developer effort agentic coding created, removed.</span>
      </div>
    </div>
  );
}
