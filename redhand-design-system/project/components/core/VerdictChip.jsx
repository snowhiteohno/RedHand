import React from "react";

/**
 * Verdict chip. The functional color key of the whole product:
 * allow = green, flag = amber, block = crimson. Renders the verdict in uppercase.
 */
export function VerdictChip({ verdict = "allow", children }) {
  const v = String(verdict).toLowerCase();
  return <span className={`chip ${v}`}>{children ?? v.toUpperCase()}</span>;
}
