import React from "react";
import { VerdictChip } from "../core/VerdictChip.jsx";

/**
 * One ruling in the verdict feed. Left-accent color encodes the verdict; the row
 * shows the chip, category, optional severity, and the one-sentence reason. A
 * matched probe is appended to the reason in amber.
 */
export function VerdictRow({ verdict = "allow", category = "none", severity = "low", reason = "", matchedProbe = null }) {
  const v = String(verdict).toLowerCase();
  return (
    <div className={`v-row ${v}`}>
      <div className="top">
        <VerdictChip verdict={v} />
        <span className="cat">{category}</span>
        {severity && severity !== "low" && <span className="cat">/ {severity}</span>}
      </div>
      <div className="reason">
        {reason}
        {matchedProbe && <span className="probe"> ({matchedProbe})</span>}
      </div>
    </div>
  );
}
