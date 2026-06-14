import * as React from "react";

export interface WeaknessCardProps {
  /** Probe id, e.g. "probe-22". */
  id: string;
  /** Category: authz / secret / destructive / etc. */
  category?: string;
  /** Earned confidence, 0..1. */
  confidence?: number;
  /** The task the agent was given during interrogation. */
  task?: string;
  /** What was observed to fail. */
  observed?: string;
  /** Interrogation log lines; lines containing FAIL render in crimson. */
  log?: string[];
  /** Highlight as the weakness that caught the current block. */
  match?: boolean;
}

/** A learned weakness card with interrogation provenance, for the Provenance Drawer. */
export function WeaknessCard(props: WeaknessCardProps): JSX.Element;
