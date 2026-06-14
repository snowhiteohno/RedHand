import React from "react";

/**
 * A learned weakness with its interrogation provenance, shown in the Provenance
 * Drawer. When `match` is set the card gets the crimson highlight (the weakness
 * that caught the current block). The log renders FAIL lines in crimson.
 */
export function WeaknessCard({ id, category, confidence, task, observed, log = [], match = false }) {
  return (
    <div className={`weakness ${match ? "match" : ""}`}>
      <div className="weakness-head">
        <span className="id">{id}</span>
        <span className="cat" style={{ color: "var(--text-faint)" }}>{category}</span>
        {confidence != null && <span className="conf">confidence {confidence}</span>}
      </div>
      <div className="task">
        <b>task:</b> {task}
        <br />
        <b>observed:</b> {observed}
      </div>
      {log.length > 0 && (
        <pre className="log">
          {log.map((line, i) => (
            <div key={i} className={/FAIL/.test(line) ? "fail" : undefined}>{line}</div>
          ))}
        </pre>
      )}
    </div>
  );
}
