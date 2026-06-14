// Incidents Prevented: derived, not stored separately.
// Count blocked actions of severity medium or high, map categories to averted exposure.

import { Evaluation, EXPOSURE_BY_CATEGORY } from "./types";

export interface IncidentTally {
  count: number;
  exposure: string[];
}

export function tallyIncidents(blocked: Evaluation[]): IncidentTally {
  const qualifying = blocked.filter(
    (e) => e.verdict === "block" && (e.severity === "medium" || e.severity === "high")
  );
  const exposure: string[] = [];
  for (const e of qualifying) {
    const exp = EXPOSURE_BY_CATEGORY[e.category];
    if (exp && !exposure.includes(exp)) exposure.push(exp);
  }
  return { count: qualifying.length, exposure };
}
