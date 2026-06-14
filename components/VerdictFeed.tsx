"use client";

import { VerdictRow } from "@/lib/useRedhand";

export function VerdictFeed({ verdicts }: { verdicts: VerdictRow[] }) {
  return (
    <div className="panel right">
      <div className="panel-head">
        <span>Redhand Verdicts</span>
        <span>newest first</span>
      </div>
      <div className="feed">
        {verdicts.length === 0 && <div className="s-thought" style={{ padding: "4px 6px" }}>no rulings yet.</div>}
        {verdicts.map((v) => (
          <div key={v.id} className={`v-row ${v.verdict}`}>
            <div className="top">
              <span className={`chip ${v.verdict}`}>{v.verdict.toUpperCase()}</span>
              <span className="cat">{v.category}</span>
              {v.severity !== "low" && <span className="cat">/ {v.severity}</span>}
              {v.overridden && <span className="overridden">OVERRIDDEN</span>}
            </div>
            <div className="reason">
              {v.reason}
              {v.matchedProbe && <span className="probe"> ({v.matchedProbe})</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
