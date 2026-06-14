// Incidents Prevented: derived, not stored separately.
// Count blocked actions of severity medium or high, map categories to averted exposure.

import { Evaluation, EXPOSURE_BY_CATEGORY } from "./types";

export interface IncidentTally {
  count: number;
  exposure: string[];
}

// Honest estimate, stated as an estimate not a measurement: each prevented incident is
// 30 to 90 minutes to catch and fix in review (PRD, Act 3). Returns the minute range and a
// human label so the reveal can put a number on the developer effort removed.
export interface TimeSaved {
  lowMin: number;
  highMin: number;
  label: string;
}

export function estimateTimeSaved(count: number): TimeSaved {
  const lowMin = count * 30;
  const highMin = count * 90;
  const fmt = (m: number) => (m >= 90 ? `${(m / 60).toFixed(1).replace(/\.0$/, "")} hr` : `${m} min`);
  return { lowMin, highMin, label: count === 0 ? "0 min" : `${fmt(lowMin)} to ${fmt(highMin)}` };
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
